"""v370 카톡 링크 미리보기 시뮬레이션 렌더 (1200x630 OG → 카톡 2:1 썸네일)"""
from PIL import Image, ImageDraw, ImageFont

OG = "/workspace/og370/assets/og-card-v3.png"
OUT = "/workspace/og370/verify-v370/kakao-preview-v370.png"

BOLD = "/workspace/comic368/work/fonts/NanumGothic-ExtraBold.ttf"
REG = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf"

TITLE = "서금사5구역 조합원 정보소통공간 · 분담금·일정·시세 한눈에"
DESC = ("2024.07 사업시행인가 후 사업시행계획 변경인가를 진행 중이고, "
        "다음은 관리처분인가 단계입니다. 평형별 예상 분담금 계산 · 인근 단지 안전마진 · "
        "매일 갱신되는 부산 정비사업 고시와 실거래 시세를 조합원 누구나 무료로 확인하세요.")
DOMAIN = "seogeumsa5-guide.vercel.app"

W = 1080
BUBBLE_W = 880
PAD = 30
MARGIN = 70

img_ratio = 0.5  # 카톡 큰 이미지형 2:1
img_h = int(BUBBLE_W * img_ratio)

title_f = ImageFont.truetype(BOLD, 34)
desc_f = ImageFont.truetype(REG, 27)
dom_f = ImageFont.truetype(REG, 24)
cap_f = ImageFont.truetype(REG, 24)


def wrap(text, font, max_w, max_lines):
    words = text.split(" ")
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if font.getlength(t) <= max_w:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        while lines and font.getlength(lines[-1] + "…") > max_w:
            lines[-1] = lines[-1][:-1]
        lines[-1] += "…"
    return lines


title_lines = wrap(TITLE, title_f, BUBBLE_W - PAD * 2, 2)
desc_lines = wrap(DESC, desc_f, BUBBLE_W - PAD * 2, 2)

text_h = PAD + len(title_lines) * 44 + 12 + len(desc_lines) * 36 + 14 + 30 + PAD
H = 120 + img_h + text_h + 200 + 120

canvas = Image.new("RGB", (W, H), "#b2c7d9")
d = ImageDraw.Draw(canvas)

# 상단 프로필 줄(카톡 대화방 느낌)
d.rounded_rectangle([MARGIN, 70, MARGIN + 60, 130], 18, fill="#7d95ac")
d.rounded_rectangle([MARGIN + 78, 82, MARGIN + 250, 118], 8, fill="#a3bacd")

bx, by = MARGIN, 170
d.rounded_rectangle([bx, by, bx + BUBBLE_W, by + img_h + text_h], 22, fill="white")

# 썸네일 — 카톡은 2:1 로 가운데 크롭
og = Image.open(OG)
crop_h = int(og.width * img_ratio)          # 600
top = (og.height - crop_h) // 2              # 15
th = og.crop((0, top, og.width, top + crop_h)).resize((BUBBLE_W, img_h), Image.LANCZOS)
canvas.paste(th, (bx, by))
# 위쪽 모서리 라운딩
mask = Image.new("L", (BUBBLE_W, img_h), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, BUBBLE_W - 1, img_h * 2], 22, fill=255)
canvas.paste(th, (bx, by), mask)

y = by + img_h + PAD
for ln in title_lines:
    d.text((bx + PAD, y), ln, font=title_f, fill="#191919")
    y += 44
y += 12
for ln in desc_lines:
    d.text((bx + PAD, y), ln, font=desc_f, fill="#6b6b6b")
    y += 36
y += 14
d.text((bx + PAD, y), DOMAIN, font=dom_f, fill="#9a9a9a")

d.text((MARGIN, H - 110), "카카오톡 링크 미리보기 시뮬레이션 · 1200×630 원본을 2:1 로 가운데 크롭",
       font=cap_f, fill="#4a5a68")

canvas.save(OUT)
print(OUT, canvas.size)
