import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const due = new Date('2026-12-01T12:00:00Z');

  it('returns 0 for an on-time return', () => {
    expect(calculateFine(due, new Date('2026-12-01T09:00:00Z'), 0.5)).toBe(0);
    expect(calculateFine(due, due, 0.5)).toBe(0);
  });

  it('charges per started day for a late return', () => {
    // exactly 3 days late
    expect(calculateFine(due, new Date('2026-12-04T12:00:00Z'), 0.5)).toBe(1.5);
    // 2 days + 1 hour late -> 3 started days
    expect(calculateFine(due, new Date('2026-12-03T13:00:00Z'), 0.5)).toBe(1.5);
  });
});
