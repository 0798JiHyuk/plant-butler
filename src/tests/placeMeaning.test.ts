import { describe, expect, it } from 'vitest';
import { copy, FORBIDDEN_WORDS } from '../core/copy';

describe('장소마다 왜 있는 곳인지 한 줄로 알려 준다', () => {
  it('정원·집·상점·카페·학교·직장의 의미 문구', () => {
    expect(copy.map.purpose.garden).toBe('해낸 작은 일이 쌓이는 곳');
    expect(copy.map.purpose.home).toBe('아무것도 안 해도 괜찮은 쉬는 곳');
    expect(copy.map.purpose.shop).toBe('모은 열매로 내 자리를 바꿔 보는 곳');
    expect(copy.map.purpose.cafe).toBe('말을 걸지 않아도 함께 있는 곳');
    expect(copy.map.purpose.school).toBe('다음에 준비할 것을 남겨 두는 곳');
    expect(copy.map.purpose.work).toBe('이어서 할 일을 남겨 두는 곳');
  });
});

describe('들어가고 나가는 말은 부드럽게', () => {
  it('일어나기·나가기·구경 버튼 문구', () => {
    expect(copy.cafe.stand).toBe('이만 일어날게요');
    expect(copy.map.stand).toBe('이만 일어날게요');
    expect(copy.cafe.leave).toBe('다시 길로 나가기');
    expect(copy.places.leave).toBe('다시 길로 나가기');
    expect(copy.cafe.visit).toBe('정원 구경 가기');
    expect(copy.cafe.readonly).toBe('구경하는 중 · 놓인 것은 그대로 둘게요');
  });
  it('바뀐 문구에도 금지어가 없다', () => {
    const changed = JSON.stringify([copy.map.purpose, copy.cafe.stand, copy.cafe.leave, copy.cafe.visit, copy.cafe.readonly, copy.places.leave, copy.map.stand]);
    for (const word of FORBIDDEN_WORDS) expect(changed).not.toContain(word);
  });
});
