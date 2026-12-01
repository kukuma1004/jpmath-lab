import { describe, expect, it } from 'vitest';
import { GroupRenderBudget } from '../src/game/render/groupRenderBudget';

function frames(budget: GroupRenderBudget, intervalMs: number, count: number): void {
  for (let i = 0; i < count; i++) budget.sample(intervalMs);
}

describe('온라인 다인전 렌더링 예산', () => {
  it('빠른 프레임과 개별 지연에는 기본 해상도를 유지한다', () => {
    const budget = new GroupRenderBudget();
    frames(budget, 16, 20);
    budget.sample(1300);
    frames(budget, 16, 50);
    expect(budget.densityLimit).toBe(Infinity);
  });

  it('느린 프레임이 이어지면 해상도를 낮추고 최저 해상도에서 멈춘다', () => {
    const budget = new GroupRenderBudget();
    frames(budget, 40, 19);
    expect(budget.densityLimit).toBe(1);
    frames(budget, 80, 10);
    expect(budget.densityLimit).toBe(.65);
    frames(budget, 80, 20);
    expect(budget.densityLimit).toBe(.65);
  });

  it('한동안 안정된 뒤 한 단계씩 복구한다', () => {
    const budget = new GroupRenderBudget();
    frames(budget, 80, 10);
    expect(budget.densityLimit).toBe(.8);
    frames(budget, 16, 300);
    expect(budget.densityLimit).toBe(.8);
    frames(budget, 16, 90);
    expect(budget.densityLimit).toBe(1);
    frames(budget, 16, 390);
    expect(budget.densityLimit).toBe(Infinity);
  });

  it('탭을 가리기 전의 긴 프레임 표본을 재사용하지 않는다', () => {
    const budget = new GroupRenderBudget();
    frames(budget, 120, 6);
    budget.discardSamples();
    budget.sample(120);
    frames(budget, 16, 50);
    expect(budget.densityLimit).toBe(Infinity);
  });
});
