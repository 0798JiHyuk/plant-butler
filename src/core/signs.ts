import { copy } from './copy';

/**
 * 마을의 길 푯말과 건물 이름 간판 자리(월드 좌표). 그림은 scene/neighborhood.ts가 그린다.
 * 푯말은 건물·화분 위나 길 한가운데에 서지 않고 갈림길 옆 잔디에 둔다(tests/signs.test.ts가 확인).
 */
/** 길 안내 푯말. 학교는 건물 간판이 알려 주므로 푯말이 없다. */
export type SignTarget = 'cafe' | 'garden';
/** left: 화살표를 왼쪽으로 뒤집는다. */
export interface Sign { to: SignTarget; x: number; y: number; left?: boolean }
export const SIGNS: readonly Sign[] = [
  { to: 'cafe', x: 2650, y: 1740 },
  { to: 'garden', x: 1500, y: 1990, left: true }, // 상점 왼쪽, 정원으로 가는 길 아래
];

/** 푯말 그림의 화면 크기(발밑 가운데가 좌표). */
export const SIGN_SIZE = { width: 112, height: 82 } as const;
export const signText = (to: SignTarget): string => copy.map[to];

export type BoardTarget = 'home' | 'shop' | 'cafe' | 'school' | 'work';
/**
 * 문 옆 이름표 그림(public/assets/garden/name-signpost.png, tools/make_name_signpost.py)의 화면 크기.
 * textFromBottom: 발밑에서 판 가운데까지의 높이. textWidth: 글자가 들어갈 판 안쪽 폭.
 */
export const NAME_POST = { width: 140, height: 108, textFromBottom: 66, textWidth: 118 } as const;
/**
 * 건물 이름표. post: true는 문 옆 땅에 세우는 팻말(좌표는 발밑)이다. 평소 화면은 새싹이 위로 약 195px까지만 보여서
 * 지붕에 달면 문 앞에서 안 보인다. post: false는 상점 그림에 이미 있는 빈 간판에 글자만 쓴다(좌표는 글자 가운데).
 */
export const BOARDS: readonly { to: BoardTarget; x: number; y: number; post: boolean }[] = [
  { to: 'home', x: 1275, y: 1620, post: true },
  { to: 'shop', x: 1965, y: 1885, post: true },
  { to: 'cafe', x: 2950, y: 1905, post: true },
  { to: 'school', x: 2232, y: 810, post: true },
  { to: 'work', x: 3660, y: 815, post: true },
  { to: 'shop', x: 1893, y: 1473, post: false },
];
export const boardText = (to: BoardTarget): string => (to === 'home' ? copy.world.home : copy.map[to]);
