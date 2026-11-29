import { copy } from './copy';

/**
 * 마을의 길 푯말과 건물 이름 간판 자리(월드 좌표). 그림은 scene/neighborhood.ts가 그린다.
 * 푯말은 건물·화분 위나 길 한가운데에 서지 않고 갈림길 옆 잔디에 둔다(tests/signs.test.ts가 확인).
 */
export type SignTarget = 'cafe' | 'school' | 'garden';
/** left: 화살표를 왼쪽으로 뒤집는다. up: 위쪽을 가리키는 푯말 그림(tools/make_wayfinder_up.py)을 쓴다. */
export interface Sign { to: SignTarget; x: number; y: number; left?: boolean; up?: boolean }
export const SIGNS: readonly Sign[] = [
  { to: 'cafe', x: 2650, y: 1740 },
  { to: 'school', x: 2560, y: 1160, up: true }, // 갈림길에서 학교 쪽으로 올라간 길의 오른쪽 잔디
  { to: 'garden', x: 1500, y: 1990, left: true }, // 상점 왼쪽, 정원으로 가는 길 아래
];

/** 푯말 그림의 화면 크기(발밑 가운데가 좌표). */
export const signSize = (sign: Pick<Sign, 'up'>): { width: number; height: number } => (sign.up ? { width: 80, height: 119 } : { width: 112, height: 82 });
export const signText = (to: SignTarget): string => copy.map[to];

export type BoardTarget = 'home' | 'shop' | 'cafe' | 'school' | 'work';
/** framed: false는 그림에 이미 빈 간판이 있어 글자만 쓴다. */
export const BOARDS: readonly { to: BoardTarget; x: number; y: number; framed: boolean }[] = [
  { to: 'home', x: 1112, y: 1372, framed: true },
  { to: 'shop', x: 1893, y: 1473, framed: false },
  { to: 'cafe', x: 3112, y: 1545, framed: true },
  { to: 'school', x: 2425, y: 330, framed: true },
  { to: 'work', x: 3545, y: 345, framed: true },
];
export const boardText = (to: BoardTarget): string => (to === 'home' ? copy.world.home : copy.map[to]);
