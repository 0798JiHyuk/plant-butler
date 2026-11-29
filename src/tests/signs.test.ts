import { describe, expect, it } from 'vitest';
import { SIGNS, SIGN_SIZE, signText } from '../core/signs';
import { BUILDING_AREAS, BUILDING_EXTRAS, roadDistance } from '../core/worldGeometry';
import { copy } from '../core/copy';

type Box = { left: number; right: number; top: number; bottom: number };
const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
/** 푯말 그림이 차지하는 네모(발밑 가운데가 좌표). */
const boxOf = (s: { x: number; y: number }): Box => ({ left: s.x - SIGN_SIZE.width / 2, right: s.x + SIGN_SIZE.width / 2, top: s.y - SIGN_SIZE.height, bottom: s.y });

describe('마을 푯말 위치', () => {
  it('카페·학교·정원 푯말이 하나씩 있다', () => {
    expect(SIGNS.map(s => s.to).sort()).toEqual(['cafe', 'garden', 'school']);
  });
  it('건물 그림과 화분·통에 겹치지 않는다', () => {
    for (const sign of SIGNS) for (const area of [...Object.values(BUILDING_AREAS), ...BUILDING_EXTRAS]) expect(overlaps(boxOf(sign), area), `${sign.to} ${sign.x},${sign.y}`).toBe(false);
  });
  it('길 한가운데에 서지 않는다(길 중심선에서 70px 이상)', () => {
    for (const sign of SIGNS) expect(roadDistance(sign.x, sign.y), sign.to).toBeGreaterThanOrEqual(70);
  });
  it('길을 알려 주는 푯말이라 길에서 너무 멀지 않다', () => {
    for (const sign of SIGNS) expect(roadDistance(sign.x, sign.y), sign.to).toBeLessThanOrEqual(220);
  });
  it('위쪽에 있는 학교는 방향 표시를 붙인다', () => {
    expect(signText('school')).toBe(`${copy.map.school} ↑`);
    expect(signText('cafe')).toBe(copy.map.cafe);
    expect(signText('garden')).toBe(copy.map.garden);
  });
});
