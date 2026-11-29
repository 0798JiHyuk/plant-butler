"""위쪽을 가리키는 푯말 그림을 옆 화살표 푯말(wood-wayfinder.png)에서 만든다.

화살표 판만 90도 돌려 세우고, 기둥은 원래 그림의 아랫부분(풀 포함)을 그대로 쓴다.
    python3 -I tools/make_wayfinder_up.py
"""
from pathlib import Path
from PIL import Image

ASSETS = Path(__file__).resolve().parents[1] / 'public/assets/garden'
# 원본(126×110)에서 잰 자리: 판은 y 21~69, 기둥 아랫부분은 y 75부터.
BOARD = (0, 21, 126, 69)
FOOT_TOP = 75
POST_CENTER = 57
BOARD_LENGTH = 96  # 세운 판의 높이(원래 길이 126을 줄여 너무 길어지지 않게)
OVERLAP = 12       # 판 아래가 기둥을 덮는 길이


def build() -> Image.Image:
    source = Image.open(ASSETS / 'wood-wayfinder.png').convert('RGBA')
    board = source.crop(BOARD).rotate(90, expand=True)  # 오른쪽 화살표 → 위쪽 화살표
    board = board.crop(board.getbbox())
    board = board.resize((board.width, BOARD_LENGTH), Image.LANCZOS)
    foot = source.crop((0, FOOT_TOP, source.width, source.height))
    foot_y = BOARD_LENGTH - OVERLAP
    out = Image.new('RGBA', (source.width, foot_y + foot.height), (0, 0, 0, 0))
    out.alpha_composite(foot, (0, foot_y))
    out.alpha_composite(board, (POST_CENTER - board.width // 2, 0))
    left, _, right, _ = out.getbbox()
    half = max(POST_CENTER - left, right - POST_CENTER)  # 기둥이 가운데 오도록 좌우를 같게 자른다
    return out.crop((POST_CENTER - half, 0, POST_CENTER + half, out.height))


if __name__ == '__main__':
    image = build()
    image.save(ASSETS / 'wood-wayfinder-up.png')
    print('wood-wayfinder-up.png', image.size)
