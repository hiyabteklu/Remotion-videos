#!/usr/bin/env python3
"""
Export PowerPoint slides from Signals_Assignment_2.pptx into:
  - public/lessons/signals2/slideXX/build-00.png ... build-NN.png (1920x1080)
  - public/lessons/signals2/slideXX/meta.json (shape bounding boxes + build order)
  - public/lessons/signals2/slides.json (combined index)

Reads each slide's real <p:timing> XML so click/afterEffect builds match the
deck's exact presentation order, and exports every shape's normalized 1920x1080
bounding box so cursor movements, highlights, and circles are placed from data.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Dict, List, Optional, Set, Tuple

TARGET_W = 1920
TARGET_H = 1080

NS = {
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}

# Register standard OOXML prefixes so written slide XML stays valid for LibreOffice
for prefix, uri in {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
    "p14": "http://schemas.microsoft.com/office/powerpoint/2010/main",
    "a14": "http://schemas.microsoft.com/office/drawing/2010/main",
    "mc": "http://schemas.openxmlformats.org/markup-compatibility/2006",
}.items():
    ET.register_namespace(prefix, uri)


def local_tag(tag: str) -> str:
    return tag.split("}", 1)[-1] if "}" in tag else tag


def get_shape_cnvpr(el: ET.Element) -> Optional[ET.Element]:
    for path in (
        "./p:nvSpPr/p:cNvPr",
        "./p:nvPicPr/p:cNvPr",
        "./p:nvGrpSpPr/p:cNvPr",
        "./p:nvCxnSpPr/p:cNvPr",
        "./p:nvGraphicFramePr/p:cNvPr",
    ):
        found = el.find(path, NS)
        if found is not None:
            return found
    return None


def parse_slide_size(zf: zipfile.ZipFile) -> Tuple[int, int]:
    pres = ET.fromstring(zf.read("ppt/presentation.xml"))
    sld_sz = pres.find("p:sldSz", NS)
    if sld_sz is None:
        return 12191695, 6858000
    return int(sld_sz.attrib["cx"]), int(sld_sz.attrib["cy"])


def parse_slide_shapes(root: ET.Element, sw: int, sh: int) -> List[dict]:
    sp_tree = root.find(".//p:spTree", NS)
    if sp_tree is None:
        return []

    shapes: List[dict] = []
    for el in sp_tree:
        tag = local_tag(el.tag)
        if tag in ("nvGrpSpPr", "grpSpPr"):
            continue
        cnvpr = get_shape_cnvpr(el)
        if cnvpr is None:
            continue

        sid = cnvpr.attrib.get("id", "")
        name = cnvpr.attrib.get("name", "")
        xfrm = el.find(".//a:xfrm", NS)
        if xfrm is None:
            xfrm = el.find(".//p:xfrm", NS)

        emu_x = emu_y = emu_w = emu_h = 0
        if xfrm is not None:
            off = xfrm.find("a:off", NS)
            ext = xfrm.find("a:ext", NS)
            if off is not None:
                emu_x = int(off.attrib.get("x", 0))
                emu_y = int(off.attrib.get("y", 0))
            if ext is not None:
                emu_w = int(ext.attrib.get("cx", 0))
                emu_h = int(ext.attrib.get("cy", 0))

        text = "".join(t.text for t in el.findall(".//a:t", NS) if t.text).strip()
        kind = "image" if tag == "pic" else ("group" if tag == "grpSp" else "shape")

        shapes.append(
            {
                "id": sid,
                "name": name,
                "kind": kind,
                "text": text,
                "bbox": {
                    "x": round(emu_x * TARGET_W / sw, 1),
                    "y": round(emu_y * TARGET_H / sh, 1),
                    "w": round(emu_w * TARGET_W / sw, 1),
                    "h": round(emu_h * TARGET_H / sh, 1),
                },
                "emu": {"x": emu_x, "y": emu_y, "w": emu_w, "h": emu_h},
            }
        )
    return shapes


def parse_entrance_steps(root: ET.Element) -> List[dict]:
    """
    Parse <p:timing> to extract sequential reveal steps.
    Supports both:
      - clickEffect groups (one build step per click)
      - afterEffect / withEffect steps inside a mainSeq container (grouped by delay)
    """
    timing = root.find("p:timing", NS)
    if timing is None:
        return []

    main_seq = None
    for ctn in timing.findall(".//p:cTn", NS):
        if ctn.attrib.get("nodeType") == "mainSeq":
            main_seq = ctn
            break
    if main_seq is None:
        return []

    # Collect (step_order_key, spid, delay_ms, node_type) for entrance animations
    entries: List[Tuple[int, int, str, str]] = []

    def walk(node: ET.Element, inherited_delay: int, click_idx: int) -> None:
        tag = local_tag(node.tag)
        if tag == "cTn":
            delay = inherited_delay
            st_cond = node.find("./p:stCondLst/p:cond", NS)
            if st_cond is not None:
                raw_delay = st_cond.attrib.get("delay", "")
                if raw_delay.isdigit():
                    delay = inherited_delay + int(raw_delay)
            node_type = node.attrib.get("nodeType", "")
            if node_type == "clickEffect":
                click_idx += 1
            if node.attrib.get("presetClass") == "entr":
                sp_ids = []
                for tgt in node.findall(".//p:spTgt", NS):
                    spid = tgt.attrib.get("spid")
                    if spid and spid not in sp_ids:
                        sp_ids.append(spid)
                for spid in sp_ids:
                    entries.append((click_idx, delay, spid, node_type or "afterEffect"))
                return
            child_lst = node.find("./p:childTnLst", NS)
            if child_lst is not None:
                for ch in child_lst:
                    walk(ch, delay, click_idx)
        else:
            for ch in node:
                walk(ch, inherited_delay, click_idx)

    # Walk direct children of mainSeq so click groups stay distinct
    child_lst = main_seq.find("./p:childTnLst", NS)
    if child_lst is not None:
        for group_idx, group_par in enumerate(child_lst):
            walk(group_par, 0, group_idx)

    if not entries:
        return []

    # Group by (click_idx, delay_ms) to preserve simultaneous withEffect reveals
    grouped: Dict[Tuple[int, int], List[str]] = {}
    for click_idx, delay_ms, spid, _ in entries:
        key = (click_idx, delay_ms)
        if key not in grouped:
            grouped[key] = []
        if spid not in grouped[key]:
            grouped[key].append(spid)

    steps: List[dict] = []
    for idx, ((click_idx, delay_ms), spids) in enumerate(sorted(grouped.items()), start=1):
        steps.append(
            {
                "index": idx,
                "clickGroup": click_idx,
                "delayMs": delay_ms,
                "spids": spids,
            }
        )
    return steps


def find_slide_entries(zf: zipfile.ZipFile) -> List[Tuple[int, str]]:
    slides = []
    for name in zf.namelist():
        m = re.fullmatch(r"ppt/slides/slide(\d+)\.xml", name)
        if m:
            slides.append((int(m.group(1)), name))
    return sorted(slides)


def strip_future_shapes(slide_xml_bytes: bytes, hidden_spids: Set[str], shape_is_static: Set[str]) -> bytes:
    """Return slide XML bytes with hidden animated shapes removed and <p:timing> stripped."""
    root = ET.fromstring(slide_xml_bytes)
    sp_tree = root.find(".//p:spTree", NS)
    if sp_tree is not None and hidden_spids:
        to_remove = []
        for el in list(sp_tree):
            cnvpr = get_shape_cnvpr(el)
            if cnvpr is None:
                continue
            sid = cnvpr.attrib.get("id", "")
            sname = cnvpr.attrib.get("name", "")
            if sid in hidden_spids and not (sname.startswith("!!") and sid in shape_is_static):
                to_remove.append(el)
        for el in to_remove:
            sp_tree.remove(el)

    timing = root.find("p:timing", NS)
    if timing is not None:
        root.remove(timing)

    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


def find_soffice() -> str:
    for candidate in ("soffice", "libreoffice"):
        found = shutil.which(candidate)
        if found:
            return found
    raise RuntimeError(
        "LibreOffice ('soffice' / 'libreoffice') is not installed. "
        "Install libreoffice-impress or pass --meta-only."
    )


def render_single_build_png(
    src_pptx: Path,
    slide_xml_path: str,
    slide_number: int,
    modified_xml_bytes: bytes,
    out_png: Path,
    soffice_bin: str,
) -> None:
    """Create a 1-slide-modified temp PPTX, export to PDF via LibreOffice, rasterize to 1920x1080 PNG."""
    with tempfile.TemporaryDirectory(prefix="slide_build_") as tmpdir:
        tmp = Path(tmpdir)
        temp_pptx = tmp / "deck.pptx"
        with zipfile.ZipFile(src_pptx, "r") as zin, zipfile.ZipFile(temp_pptx, "w", zipfile.ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                data = modified_xml_bytes if item.filename == slide_xml_path else zin.read(item.filename)
                zout.writestr(item, data)

        pdf_dir = tmp / "pdf"
        pdf_dir.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                soffice_bin,
                "--headless",
                "--norestore",
                "--convert-to",
                "pdf",
                "--outdir",
                str(pdf_dir),
                str(temp_pptx),
            ],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        pdf_path = pdf_dir / "deck.pdf"
        if not pdf_path.exists():
            raise RuntimeError(f"LibreOffice did not produce PDF for {out_png}")

        png_prefix = tmp / "page"
        subprocess.run(
            [
                "pdftoppm",
                "-png",
                "-r",
                "144",
                "-f",
                str(slide_number),
                "-l",
                str(slide_number),
                "-singlefile",
                str(pdf_path),
                str(png_prefix),
            ],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        raw_png = Path(f"{png_prefix}.png")
        if not raw_png.exists():
            raise RuntimeError(f"pdftoppm did not produce PNG for slide {slide_number}")

        # Ensure exact 1920x1080 dimensions
        out_png.parent.mkdir(parents=True, exist_ok=True)
        try:
            from PIL import Image

            with Image.open(raw_png) as img:
                img = img.convert("RGB")
                if img.size != (TARGET_W, TARGET_H):
                    img = img.resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)
                img.save(out_png, format="PNG", optimize=True)
        except ImportError:
            shutil.copy2(raw_png, out_png)


def export_slide(
    src_pptx: Path,
    slide_number: int,
    slide_xml_path: str,
    out_root: Path,
    sw: int,
    sh: int,
    meta_only: bool,
    soffice_bin: Optional[str],
) -> dict:
    with zipfile.ZipFile(src_pptx, "r") as zf:
        raw_xml = zf.read(slide_xml_path)

    root = ET.fromstring(raw_xml)
    shapes = parse_slide_shapes(root, sw, sh)
    entrance_steps = parse_entrance_steps(root)

    animated_spids = {spid for step in entrance_steps for spid in step["spids"]}
    shape_is_static = {s["id"] for s in shapes if s["name"].startswith("!!") and s["id"] not in animated_spids}
    shape_by_id: Dict[str, dict] = {}
    for s in shapes:
        if s["id"] in animated_spids or s["id"] not in shape_by_id:
            shape_by_id[s["id"]] = s

    slide_dir = out_root / f"slide{slide_number:02d}"
    slide_dir.mkdir(parents=True, exist_ok=True)

    # Build 0 is the base slide (all non-animated shapes visible); builds 1..N add each entrance step
    builds = []
    revealed_so_far: List[str] = []
    total_steps = len(entrance_steps)

    for build_idx in range(total_steps + 1):
        newly_revealed: List[str] = []
        delay_ms = 0
        if build_idx > 0:
            step = entrance_steps[build_idx - 1]
            delay_ms = step["delayMs"]
            for spid in step["spids"]:
                if spid not in revealed_so_far:
                    revealed_so_far.append(spid)
                    newly_revealed.append(spid)

        hidden_spids = animated_spids - set(revealed_so_far)
        rel_png = f"lessons/signals2/slide{slide_number:02d}/build-{build_idx:02d}.png"
        out_png = out_root / f"slide{slide_number:02d}" / f"build-{build_idx:02d}.png"

        if not meta_only:
            assert soffice_bin is not None
            modified_bytes = strip_future_shapes(raw_xml, hidden_spids, shape_is_static)
            render_single_build_png(
                src_pptx,
                slide_xml_path,
                slide_number,
                modified_bytes,
                out_png,
                soffice_bin,
            )

        labels = [
            shape_by_id[spid]["text"] or shape_by_id[spid]["name"]
            for spid in newly_revealed
            if spid in shape_by_id
        ]
        builds.append(
            {
                "index": build_idx,
                "delayMs": delay_ms,
                "image": rel_png,
                "newlyRevealedSpids": newly_revealed,
                "revealedSpids": list(revealed_so_far),
                "label": " + ".join(labels) if labels else "Base slide",
            }
        )

    meta = {
        "slide": slide_number,
        "width": TARGET_W,
        "height": TARGET_H,
        "emuWidth": sw,
        "emuHeight": sh,
        "buildCount": len(builds),
        "builds": builds,
        "shapes": shapes,
    }
    meta_path = slide_dir / "meta.json"
    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return meta


def parse_slide_selection(spec: str, available: List[int]) -> List[int]:
    spec = spec.strip().lower()
    if spec == "all":
        return available
    selected: List[int] = []
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-", 1)
            for n in range(int(a), int(b) + 1):
                if n in available and n not in selected:
                    selected.append(n)
        else:
            n = int(part)
            if n not in available:
                raise ValueError(f"Slide {n} not found in deck (available: {available[0]}..{available[-1]})")
            if n not in selected:
                selected.append(n)
    return selected


def main() -> int:
    parser = argparse.ArgumentParser(description="Export PPTX builds and shape metadata for Remotion lessons.")
    parser.add_argument("--pptx", default="Signals_Assignment_2.pptx", help="Path to source PPTX")
    parser.add_argument("--out", default="public/lessons/signals2", help="Output directory")
    parser.add_argument("--slide", default="all", help="Slide number (e.g. 7), range (1-3), list (7,9), or 'all'")
    parser.add_argument("--meta-only", action="store_true", help="Export meta.json/slides.json without LibreOffice rendering")
    args = parser.parse_args()

    src_pptx = Path(args.pptx)
    if not src_pptx.exists():
        print(f"ERROR: PPTX file not found: {src_pptx}", file=sys.stderr)
        return 1

    out_root = Path(args.out)
    out_root.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(src_pptx, "r") as zf:
        sw, sh = parse_slide_size(zf)
        entries = find_slide_entries(zf)

    slide_map = dict(entries)
    available = sorted(slide_map.keys())
    selected = parse_slide_selection(args.slide, available)
    soffice_bin = None if args.meta_only else find_soffice()

    # Load existing slides.json index so partial exports (e.g. --slide 7) keep prior entries
    index_path = out_root / "slides.json"
    combined: Dict[str, dict] = {}
    if index_path.exists():
        try:
            existing = json.loads(index_path.read_text(encoding="utf-8"))
            if isinstance(existing, dict) and "slides" in existing:
                combined = dict(existing["slides"])
        except Exception:
            combined = {}

    for num in selected:
        meta = export_slide(
            src_pptx=src_pptx,
            slide_number=num,
            slide_xml_path=slide_map[num],
            out_root=out_root,
            sw=sw,
            sh=sh,
            meta_only=args.meta_only,
            soffice_bin=soffice_bin,
        )
        combined[str(num)] = {
            "slide": num,
            "buildCount": meta["buildCount"],
            "meta": f"lessons/signals2/slide{num:02d}/meta.json",
        }
        mode_note = "metadata only" if args.meta_only else f"{meta['buildCount']} build PNGs"
        print(f"Exported slide {num:02d}: {len(meta['shapes'])} shapes, {mode_note}")

    index_payload = {
        "source": str(src_pptx),
        "width": TARGET_W,
        "height": TARGET_H,
        "slideCount": len(available),
        "slides": dict(sorted(combined.items(), key=lambda kv: int(kv[0]))),
    }
    index_path.write_text(json.dumps(index_payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {index_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
