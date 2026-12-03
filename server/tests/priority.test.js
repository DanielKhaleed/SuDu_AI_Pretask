const { computePriorityScore } = require('../src/domain/priority');

const NOW = new Date('2026-01-01T12:00:00Z');

describe('computePriorityScore', () => {
  it('scores overdue, high-volume orders at 100', () => {
    expect(computePriorityScore({ quantity: 5000, dueDate: '2025-12-30' }, NOW)).toBe(100);
  });

  it('ranks a closer due date higher than a distant one', () => {
    const soon = computePriorityScore({ quantity: 100, dueDate: '2026-01-03' }, NOW);
    const later = computePriorityScore({ quantity: 100, dueDate: '2026-01-25' }, NOW);
    expect(soon).toBeGreaterThan(later);
  });

  it('ranks a larger quantity higher for the same due date', () => {
    const big = computePriorityScore({ quantity: 900, dueDate: '2026-01-10' }, NOW);
    const small = computePriorityScore({ quantity: 10, dueDate: '2026-01-10' }, NOW);
    expect(big).toBeGreaterThan(small);
  });

  it('always scores completed orders 0', () => {
    expect(
      computePriorityScore({ quantity: 5000, dueDate: '2025-12-30', status: 'Completed' }, NOW)
    ).toBe(0);
  });
});
