"""건물 이름표 그림을 만든다: 마젠타 배경을 지우고 게임 크기의 두 배로 줄인다.

    python3 -I tools/make_name_signpost.py
원본: art/source/name-signpost.png (글자 없는 팻말, 마젠타 배경)
결과: public/assets/garden/name-signpost.png (게임에서 core/signs.ts의 NAME_POST 크기로 보인다)
"""
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'art/source/name-signpost.png'
OUT = ROOT / 'public/assets/garden/name-signpost.png'
SIZE = (280, 216)  # NAME_POST(140×108)의 두 배


def is_background(r: int, g: int, b: int) -> bool:
    """압축 때문에 순수 마젠타가 아니어서, 빨강·파랑이 높고 초록이 낮은 색을 배경으로 본다."""
    return r > 150 and b > 150 and g < min(r, b) * 0.55


def build() -> Image.Image:
    source = Image.open(SOURCE).convert('RGB')
    mask = Image.new('L', source.size, 255)
    raw = source.tobytes()
    mask.putdata([0 if is_background(raw[i], raw[i + 1], raw[i + 2]) else 255 for i in range(0, len(raw), 3)])
    mask = mask.filter(ImageFilter.MinFilter(3))  # 가장자리에 남는 분홍 테두리를 한 칸 깎는다
    image = source.convert('RGBA')
    image.putalpha(mask)
    image = image.crop(mask.getbbox())
    # 투명한 곳의 분홍색이 줄일 때 섞이지 않도록 알파를 곱한 상태로 줄인다.
    return image.convert('RGBa').resize(SIZE, Image.LANCZOS).convert('RGBA')


if __name__ == '__main__':
    result = build()
    result.save(OUT)
    print('name-signpost.png', result.size)
