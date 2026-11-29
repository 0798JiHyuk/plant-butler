import { describe, expect, it } from 'vitest';
import { BOARDS, NAME_POST, SIGNS, SIGN_SIZE, boardText } from '../core/signs';
import { BUILDING_AREAS, BUILDING_EXTRAS, LANDMARKS, roadDistance } from '../core/worldGeometry';
import { copy } from '../core/copy';

type Box = { left: number; right: number; top: number; bottom: number };
const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
/** 푯말 그림이 차지하는 네모(발밑 가운데가 좌표). */
const boxOf = (s: { x: number; y: number }): Box => ({ left: s.x - SIGN_SIZE.width / 2, right: s.x + SIGN_SIZE.width / 2, top: s.y - SIGN_SIZE.height, bottom: s.y });
const assetNames = Object.keys(import.meta.glob('/public/assets/garden/wood-wayfinder*.png')).map(p => p.split('/').pop());

describe('마을 푯말 위치', () => {
  it('길 안내 푯말은 카페와 정원 둘이다(학교는 건물 간판이 알려 준다)', () => {
    expect(SIGNS.map(s => s.to).sort()).toEqual(['cafe', 'garden']);
  });
  it('건물 그림과 화분·통에 겹치지 않는다', () => {
    for (const sign of SIGNS) for (const area of [...Object.values(BUILDING_AREAS), ...BUILDING_EXTRAS]) expect(overlaps(boxOf(sign), area), `${sign.to} ${sign.x},${sign.y}`).toBe(false);
  });
  it('길 한가운데에 서지 않고, 길에서 너무 멀지도 않다', () => {
    for (const sign of SIGNS) {
      expect(roadDistance(sign.x, sign.y), sign.to).toBeGreaterThanOrEqual(70);
      expect(roadDistance(sign.x, sign.y), sign.to).toBeLessThanOrEqual(220);
    }
  });
  it('푯말 그림 파일이 있다', () => {
    expect(assetNames).toContain('wood-wayfinder.png');
  });
});

describe('건물 이름표', () => {
  const posts = BOARDS.filter(b => b.post);
  it('집·상점·카페·학교·직장 문 옆에 하나씩 서 있다', () => {
    expect(posts.map(b => b.to).sort()).toEqual(['cafe', 'home', 'school', 'shop', 'work']);
  });
  it('이름은 화면 문구에서 가져온다', () => {
    expect(boardText('home')).toBe(copy.world.home);
    expect(boardText('shop')).toBe(copy.map.shop);
    expect(boardText('cafe')).toBe(copy.map.cafe);
    expect(boardText('school')).toBe(copy.map.school);
    expect(boardText('work')).toBe(copy.map.work);
  });
  it('문 앞에 서면 보인다: 화면 높이(위아래 약 195px) 안, 문에서 가깝다', () => {
    for (const post of posts) {
      const door = LANDMARKS[post.to];
      expect(Math.abs(post.y - door.y), post.to).toBeLessThanOrEqual(30);
      expect(post.y - NAME_POST.height, post.to).toBeGreaterThan(door.y - 150); // 이름판 윗부분까지 화면 안
      expect(Math.abs(post.x - door.x), post.to).toBeLessThanOrEqual(260);
    }
  });
  it('계단과 문을 가리지 않게 문에서 옆으로 떨어져 있다', () => {
    for (const post of posts) expect(Math.abs(post.x - LANDMARKS[post.to].x), post.to).toBeGreaterThanOrEqual(125);
  });
  it('이름표 그림 파일이 있고, 글자 자리는 판 안이다', () => {
    const files = Object.keys(import.meta.glob('/public/assets/garden/name-signpost.png'));
    expect(files.length).toBe(1);
    expect(NAME_POST.textFromBottom).toBeGreaterThan(NAME_POST.height * 0.4);
    expect(NAME_POST.textFromBottom).toBeLessThan(NAME_POST.height * 0.8);
    expect(NAME_POST.textWidth).toBeLessThan(NAME_POST.width);
  });
  it('상점은 그림에 이미 있는 빈 간판에도 글자를 쓴다', () => {
    expect(BOARDS.filter(b => !b.post).map(b => b.to)).toEqual(['shop']);
  });
});
