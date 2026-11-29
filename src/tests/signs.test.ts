import { describe, expect, it } from 'vitest';
import { BOARDS, SIGNS, boardText, signSize, signText } from '../core/signs';
import { BUILDING_AREAS, BUILDING_EXTRAS, LANDMARKS, roadDistance } from '../core/worldGeometry';
import { copy } from '../core/copy';

type Box = { left: number; right: number; top: number; bottom: number };
const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
/** 푯말 그림이 차지하는 네모(발밑 가운데가 좌표). */
const boxOf = (s: (typeof SIGNS)[number]): Box => { const { width, height } = signSize(s); return { left: s.x - width / 2, right: s.x + width / 2, top: s.y - height, bottom: s.y }; };
const audio = Object.keys(import.meta.glob('/public/assets/garden/wood-wayfinder*.png')).map(p => p.split('/').pop());

describe('마을 푯말 위치', () => {
  it('카페·학교·정원 푯말이 하나씩 있다', () => {
    expect(SIGNS.map(s => s.to).sort()).toEqual(['cafe', 'garden', 'school']);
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
  it('학교 푯말만 위쪽을 가리키고, 갈림길에서 학교 쪽으로 올라간 자리에 있다', () => {
    const school = SIGNS.find(s => s.to === 'school')!;
    expect(school.up).toBe(true);
    expect(SIGNS.filter(s => s.up).length).toBe(1);
    expect(school.y).toBeLessThanOrEqual(1200);
    expect(school.y).toBeGreaterThan(BUILDING_AREAS.school.bottom + 200);
    expect(signText('school')).toBe(copy.map.school);
  });
  it('푯말 그림 파일이 있다', () => {
    expect(audio).toContain('wood-wayfinder.png');
    expect(audio).toContain('wood-wayfinder-up.png');
  });
});

describe('건물 이름 간판', () => {
  it('집·상점·카페·학교·직장에 하나씩 있다', () => {
    expect(BOARDS.map(b => b.to).sort()).toEqual(['cafe', 'home', 'school', 'shop', 'work']);
  });
  it('간판 글은 화면 문구에서 가져온다', () => {
    expect(boardText('home')).toBe(copy.world.home);
    expect(boardText('shop')).toBe(copy.map.shop);
    expect(boardText('cafe')).toBe(copy.map.cafe);
    expect(boardText('school')).toBe(copy.map.school);
    expect(boardText('work')).toBe(copy.map.work);
  });
  it('각 건물 그림 안, 문보다 위에 있다', () => {
    for (const board of BOARDS) {
      const area = BUILDING_AREAS[board.to];
      expect(board.x, board.to).toBeGreaterThan(area.left);
      expect(board.x, board.to).toBeLessThan(area.right);
      expect(board.y, board.to).toBeGreaterThan(area.top);
      expect(board.y, board.to).toBeLessThan(LANDMARKS[board.to].y - 200);
    }
  });
  it('상점은 그림에 이미 있는 빈 간판에 글자만 쓴다', () => {
    expect(BOARDS.filter(b => !b.framed).map(b => b.to)).toEqual(['shop']);
  });
});
