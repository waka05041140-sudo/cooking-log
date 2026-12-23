#!/usr/bin/env python3
"""Prepare reviewed 4x2 recipe artwork without installing tools on CI.

Inputs: manifest JSON with items[{sheet,position,id,title}] (or a plain list),
source-map JSON [{sheet,path,sha256?}], and an unused output directory.
Run locally with ImageMagick, Pillow and numpy already available. Review the
result before uploading the per-sheet JSON. This never modifies app data.
"""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess

import numpy as np
from PIL import Image


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def foreground(image):
    a = np.array(image.convert("RGB"))
    high, low = a.max(axis=2), a.min(axis=2)
    return (low < 210) & ((high - low > 20) | (high < 170))


def main():
    parser = argparse.ArgumentParser(__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("source_map", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--prefix", default="b20261222", help="Stable artwork series prefix")
    parser.add_argument("--allow-other-size", action="store_true", help="Manually reviewed nonstandard sheet size")
    args = parser.parse_args()
    if not re.fullmatch(r"b[0-9]{8}", args.prefix):
        raise ValueError("Prefix must be b followed by eight digits")
    if args.output.exists():
        raise SystemExit("Choose a fresh output directory; no files were overwritten.")
    magick = shutil.which("magick")
    convert = [magick] if magick else [shutil.which("convert") or "convert"]
    identify = [magick, "identify"] if magick else [shutil.which("identify") or "identify"]
    manifest = read_json(args.manifest)
    items = manifest["items"] if isinstance(manifest, dict) else manifest
    sources = read_json(args.source_map)
    if len({s["sheet"] for s in sources}) != len(sources):
        raise ValueError("Duplicate source sheet number")
    requested = {s["sheet"] for s in sources}
    selected = [r for r in items if r["sheet"] in requested]
    slot_map = {(r["sheet"], r["position"]):r for r in selected}
    if len(slot_map) != len(selected) or not selected or any(not 1 <= p <= 8 for _,p in slot_map):
        raise ValueError("Duplicate, invalid or empty manifest positions")
    if {r["sheet"] for r in selected} != requested:
        raise ValueError("Source map contains a sheet not present in the manifest")
    args.output.mkdir(parents=True)
    tiles_dir = args.output / "tiles"
    tiles_dir.mkdir()
    report = {"status":"passed", "images":[], "blank_slots":[], "warnings":[]}
    for source in sorted(sources, key=lambda s:s["sheet"]):
        sheet = source["sheet"]
        p = Path(source["path"])
        if not p.is_absolute():
            p = args.source_map.resolve().parent / p
        raw = p.read_bytes()
        source_sha = sha256(raw)
        if source.get("sha256") and source["sha256"] != source_sha:
            raise ValueError(f"Source hash changed: sheet {sheet}")
        dims = subprocess.check_output(identify + ["-format", "%wx%h", str(p)]).decode()
        if dims not in ("1408x704", "1493x640") and not args.allow_other_size:
            raise ValueError(f"Unexpected image size {dims} on sheet {sheet}; inspect layout before overriding")
        width, height = map(int, dims.split("x"))
        if not (1.8 <= width/height <= 2.6):
            raise ValueError(f"Sheet {sheet} is not a suitable 4x2 grid")
        bg = subprocess.check_output(convert + [str(p), "-format", "%[pixel:p{0,0}]", "info:"]).decode()
        source_image = Image.open(p).convert("RGB")
        staged = []
        for pos in range(1, 9):
            k = pos-1
            x0, x1 = k%4*width//4, (k%4+1)*width//4
            y0, y1 = k//4*height//2, (k//4+1)*height//2
            cw, ch = x1-x0, y1-y0
            r = slot_map.get((sheet,pos))
            if not r:
                n = int(foreground(source_image.crop((x0,y0,x1,y1))).sum())
                report["blank_slots"].append({"sheet":sheet,"position":pos,"foreground_pixels":n})
                if n > 500:
                    report["warnings"].append(f"Unexpected drawing in unused slot {sheet}-{pos}; never import it.")
                continue
            art_id = f"{args.prefix}-s{sheet:02d}-{pos:02d}"
            path = tiles_dir / (art_id + ".webp")
            cmd = convert + [str(p),"-crop",f"{cw}x{ch}+{x0}+{y0}","+repage"]
            if (cw,ch) != (352,352):
                side = max(cw,ch)
                cmd += ["-background",bg,"-gravity","center","-extent",f"{side}x{side}","-filter","point","-resize","352x352"]
            subprocess.run(cmd + ["-define","webp:lossless=true",str(path)], check=True)
            with Image.open(path) as im:
                if im.size != (352,352) or im.format != "WEBP":
                    raise ValueError(f"Invalid output: {art_id}")
                yy,xx = np.where(foreground(im))
            if len(xx) < 500:
                raise ValueError(f"Expected artwork missing: {sheet}-{pos} {r['title']}")
            margin = int(min(xx.min(), yy.min(), 351-xx.max(), 351-yy.max()))
            if margin < 3:
                report["warnings"].append(f"Review possible clipping: {sheet}-{pos} {r['title']}")
            b = path.read_bytes()
            row = {"artId":art_id,"sha256":sha256(b),"source_sha256":source_sha,
                   "source_dimensions":dims,"source_crop":[x0,y0,cw,ch],"min_foreground_margin":margin}
            staged.append({**row,"data":base64.b64encode(b).decode()})
            report["images"].append({**row,"sheet":sheet,"position":pos,"id":r["id"],"title":r["title"],"size_bytes":len(b)})
        write_json(args.output / f"precut-{sheet:02d}.json", staged)
    if len(report["images"]) != len(selected):
        raise ValueError("Output count mismatch")
    if len({r["sha256"] for r in report["images"]}) != len(selected):
        report["warnings"].append("Duplicate exact artwork found; review before importing.")
    report.update(count=len(selected),bytes=sum(r["size_bytes"] for r in report["images"]))
    if report["warnings"]:
        report["status"] = "review_required"
    write_json(args.output / "report.json", report)
    print(json.dumps({k:v for k,v in report.items() if k!="images"}, ensure_ascii=False))
    if report["warnings"]:
        raise SystemExit(2)


if __name__ == "__main__":
    main()
