import { copy } from './copy';

/**
 * 마을 푯말의 자리(발밑 가운데, 월드 좌표)와 화살표 방향. 그림은 scene/neighborhood.ts가 그린다.
 * 건물·화분 위나 길 한가운데에 서지 않고 갈림길 옆 잔디에 둔다(tests/signs.test.ts가 확인).
 */
export type SignTarget = 'cafe' | 'school' | 'garden';
export const SIGN_SIZE = { width: 112, height: 82 } as const;
/** left: 화살표를 왼쪽으로 뒤집는다. */
export const SIGNS: readonly { to: SignTarget; x: number; y: number; left: boolean }[] = [
  { to: 'cafe', x: 2650, y: 1740, left: false },
  { to: 'school', x: 2590, y: 1390, left: true }, // 길 오른쪽 잔디. 학교는 위쪽이라 글자에 ↑
  { to: 'garden', x: 1500, y: 1990, left: true }, // 상점 왼쪽, 정원으로 가는 길 아래
];

export const signText = (to: SignTarget): string => (to === 'school' ? `${copy.map.school} ↑` : copy.map[to]);
