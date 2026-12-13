#!/usr/bin/env python3
"""
만화 상단 타이틀 배너 합성 — "만화로 배우는 하루 1분 재개발 상식"

data/comics.json 이 가리키는 만화 이미지(assets/comics/epNN-YYYY-MM-DD.png) 맨 위에
assets/comics/comic-header-banner.png(1600×380 슬림형)를 폭에 맞춰 붙인다.
사이트 뷰어 · 이미지 저장 · 카톡 공유 묶음 어디서 보든 같은 이미지 파일을 쓰므로
한 번 합성해 두면 세 경로가 모두 배너를 갖는다.

멱등성
  · 원본은 처음 한 번 assets/comics/_src/ 로 백업하고, 이후에는 항상 _src 에서
    다시 합성한다. 몇 번을 돌려도 배너가 두 번 붙지 않는다.
  · 결과 파일 해시와 배너 해시를 _src/state.json 에 기록해, 바뀐 것이 없으면 건너뛴다.
  · 배너 이미지를 새로 만들어 두고 다시 돌리면 전 만화가 새 배너로 다시 합성된다.

용량
  · 합성 결과는 팔레트 256색(디더링)으로 줄여 저장한다(웹툰 플랫 컬러라 육안 차이 없음).
    ep02 2.38MB → 약 0.96MB.

쓰는 법
  python3 scripts/add_comic_header.py                # assets/comics/ep*.png 전부
  python3 scripts/add_comic_header.py --dry-run      # 무엇을 할지만 출력
  python3 scripts/add_comic_header.py --force        # 기록 무시하고 다시 합성
  python3 scripts/add_comic_header.py --restore      # 원본(_src)으로 되돌리기
  python3 scripts/add_comic_header.py --gap 18 --colors 256 --banner <path> [파일…]
"""

import argparse
import hashlib
import json
import shutil
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
COMICS = ROOT / "assets" / "comics"
SRC = COMICS / "_src"
BANNER = COMICS / "comic-header-banner.png"
STATE = SRC / "state.json"

# 배너와 만화 사이 흰 여백(px, 만화 폭 기준 아님 — 고정 px)
DEFAULT_GAP = 20
DEFAULT_COLORS = 256


def sha(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_state() -> dict:
    try:
        return json.loads(STATE.read_text("utf-8"))
    except Exception:
        return {}


def save_state(state: dict) -> None:
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=2, sort_keys=True) + "\n", "utf-8")


def target_files(args_files) -> list:
    if args_files:
        out = []
        for a in args_files:
            p = Path(a)
            if not p.is_absolute():
                p = (ROOT / a) if (ROOT / a).exists() else (COMICS / a)
            out.append(p)
        return out
    return sorted(p for p in COMICS.glob("ep*.png") if p.is_file())


def has_banner(path: Path, banner: Image.Image, tol: float = 9.0) -> bool:
    """이미 맨 위에 같은 배너가 붙어 있는지 — 원본 백업 없이도 두 번 붙이지 않게."""
    try:
        im = Image.open(path).convert("RGB")
    except Exception:
        return False
    W = im.width
    bh = round(banner.height * W / banner.width)
    if im.height < bh:
        return False
    strip = im.crop((0, 0, W, bh)).resize((64, 24), Image.BILINEAR)
    ref = banner.resize((64, 24), Image.BILINEAR)
    a = list(strip.getdata())
    b = list(ref.getdata())
    diff = sum(abs(p[0] - q[0]) + abs(p[1] - q[1]) + abs(p[2] - q[2]) for p, q in zip(a, b)) / (len(a) * 3)
    return diff < tol


def composite(comic_path: Path, banner: Image.Image, gap: int, colors: int):
    """원본 만화 위에 배너를 붙인 결과 이미지를 돌려준다."""
    comic = Image.open(comic_path).convert("RGB")
    W, H = comic.size

    bw = W
    bh = max(1, round(banner.height * bw / banner.width))
    ban = banner.resize((bw, bh), Image.LANCZOS)

    canvas = Image.new("RGB", (W, bh + gap + H), (255, 255, 255))
    canvas.paste(ban, (0, 0))
    canvas.paste(comic, (0, bh + gap))

    if colors and colors < 256:
        return canvas.quantize(colors=colors, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG)
    if colors:
        return canvas.quantize(colors=colors, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG)
    return canvas


def restore(files: list) -> int:
    n = 0
    for f in files:
        orig = SRC / f.name
        if orig.exists():
            shutil.copy2(orig, f)
            print(f"↩︎ {f.name} ← _src/{f.name}")
            n += 1
        else:
            print(f"· {f.name}: 원본 백업 없음")
    return n


def main() -> int:
    ap = argparse.ArgumentParser(description="만화 상단 타이틀 배너 합성")
    ap.add_argument("files", nargs="*", help="합성할 만화 이미지(기본: assets/comics/ep*.png)")
    ap.add_argument("--banner", default=str(BANNER), help="타이틀 배너 이미지")
    ap.add_argument("--gap", type=int, default=DEFAULT_GAP, help="배너와 만화 사이 흰 여백 px")
    ap.add_argument("--colors", type=int, default=DEFAULT_COLORS, help="팔레트 색 수(0이면 원본 모드 유지)")
    ap.add_argument("--force", action="store_true", help="기록을 무시하고 다시 합성")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--restore", action="store_true", help="원본(_src)으로 되돌리기")
    args = ap.parse_args()

    files = target_files(args.files)
    if not files:
        print("합성할 만화가 없다")
        return 1

    if args.restore:
        print(f"되돌림 {restore(files)}개")
        return 0

    banner_path = Path(args.banner)
    if not banner_path.is_absolute():
        banner_path = ROOT / banner_path
    if not banner_path.exists():
        print(f"배너 이미지가 없다: {banner_path}")
        return 1

    banner = Image.open(banner_path).convert("RGB")
    banner_sha = sha(banner_path)
    state = load_state()
    SRC.mkdir(parents=True, exist_ok=True)

    changed = 0
    for f in files:
        if not f.exists():
            print(f"· {f.name}: 파일 없음 — 건너뜀")
            continue

        rec = state.get(f.name, {})
        cur_sha = sha(f)
        if not args.force and rec.get("out") == cur_sha and rec.get("banner") == banner_sha:
            print(f"✓ {f.name}: 이미 최신 배너 (건너뜀)")
            continue

        orig = SRC / f.name
        if orig.exists():
            source = orig
        else:
            # 처음 한 번만 원본을 백업하고, 그 백업을 원본으로 삼는다
            if not args.force and (has_banner(f, banner) or (rec.get("banner") and rec.get("out") == cur_sha)):
                # 이미 배너가 붙은 파일인데 원본 백업이 없다 = 또 붙이면 두 번이 된다
                print(f"✓ {f.name}: 이미 배너가 붙어 있음 (원본 백업 없음 — 건너뜀)")
                continue
            if not args.dry_run:
                shutil.copy2(f, orig)
            source = orig
            print(f"  원본 백업 → assets/comics/_src/{f.name}")

        if args.dry_run:
            sw, sh = Image.open(source if source.exists() else f).size
            bh = round(banner.height * sw / banner.width)
            print(f"→ {f.name}: 배너 합성 예정 ({sw}×{sh} → {sw}×{sh + bh + args.gap}, gap {args.gap})")
            continue

        out = composite(source, banner, args.gap, args.colors)
        out.save(f, optimize=True)
        w, h = out.size
        ny = sha(f)
        state[f.name] = {"out": ny, "banner": banner_sha, "size": [w, h]}
        save_state(state)
        kb = round(f.stat().st_size / 1024)
        print(f"✔ {f.name}: {w}×{h} · {kb}KB")
        changed += 1

    print(f"완료 — {changed}개 갱신")
    return 0


if __name__ == "__main__":
    sys.exit(main())
