import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monthBranch } from '../src/lunar/monthBuilder.ts';
import { landingBranch } from '../src/lunar/dayCounter.ts';
import { branchDirection } from '../src/direction/branchDirection.ts';
import { oppositeBranch } from '../src/direction/opposite.ts';

const DEFAULT_OPTS = { startFromMonthBranch: true };

test('农历十月初八：月支亥，落点午，对冲子，轴线正南—正北', () => {
  const mb = monthBranch(10);
  assert.equal(mb, '亥');
  const landing = landingBranch(mb, 8, DEFAULT_OPTS);
  assert.equal(landing, '午');
  const opp = oppositeBranch(landing);
  assert.equal(opp, '子');
  assert.equal(branchDirection(landing).direction, '正南');
  assert.equal(branchDirection(landing).angle, 180);
  assert.equal(branchDirection(opp).direction, '正北');
  assert.equal(branchDirection(opp).angle, 0);
  assert.equal(`${branchDirection(landing).direction}—${branchDirection(opp).direction}`, '正南—正北');
});

test('农历三月初三：月支辰，落点午，对冲子，轴线正南—正北', () => {
  const mb = monthBranch(3);
  assert.equal(mb, '辰');
  const landing = landingBranch(mb, 3, DEFAULT_OPTS);
  assert.equal(landing, '午');
  assert.equal(oppositeBranch(landing), '子');
});

test('农历十一月二十八：按“初一=月支”规则落点为卯', () => {
  // 注意：需求文档示例 2 写的是“落点为寅”，但按核心规则（初一=月支本身）
  // 与示例 1、3 一致的公式计算，十一月二十八落点应为卯（正东）而非寅。
  // 这里按一致公式断言；若确认采用另一种计数约定，请调整此用例。
  const mb = monthBranch(11);
  assert.equal(mb, '子');
  const landing = landingBranch(mb, 28, DEFAULT_OPTS);
  assert.equal(landing, '卯');
  assert.equal(branchDirection(landing).direction, '正东');
  assert.equal(oppositeBranch(landing), '酉');
});

test('地支角度表正确（子0 丑30 寅60 卯90 辰120 巳150 午180 未210 申240 酉270 戌300 亥330）', () => {
  const expect: Record<string, number> = {
    子: 0, 丑: 30, 寅: 60, 卯: 90, 辰: 120, 巳: 150,
    午: 180, 未: 210, 申: 240, 酉: 270, 戌: 300, 亥: 330,
  };
  for (const [b, a] of Object.entries(expect)) {
    assert.equal(branchDirection(b as any).angle, a);
  }
});

test('对冲角度相差 180°', () => {
  for (const b of ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'] as any[]) {
    const d = branchDirection(b);
    const opp = oppositeBranch(b);
    const od = branchDirection(opp);
    assert.equal((od.angle - d.angle + 360) % 360, 180);
  }
});

test('初一两种模式：默认从月支本身；另一种从下一个地支开始', () => {
  const mb = monthBranch(1); // 正月=寅
  // 模式 A：初一=寅，初三=午
  assert.equal(landingBranch(mb, 3, { startFromMonthBranch: true }), '辰');
  // 模式 B：初一=卯（月支的下一个），初三=巳
  assert.equal(landingBranch(mb, 3, { startFromMonthBranch: false }), '巳');
});

