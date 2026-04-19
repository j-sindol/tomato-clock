const { degToRad, wedgePath, handAngle, formatTime } = require('../js/dial.js');

describe('degToRad', () => {
  test('converts 180 degrees to radians (approximately Pi)', () => {
    expect(degToRad(180)).toBeCloseTo(Math.PI);
  });

  test('converts 0 degrees to 0', () => {
    expect(degToRad(0)).toBe(0);
  });
});

describe('wedgePath', () => {
  test('fraction 0 returns path starting with M 60 60', () => {
    const path = wedgePath(0);
    expect(path.startsWith('M 60 60')).toBe(true);
    expect(typeof path).toBe('string');
  });

  test('fraction 1 returns full circle path containing A 54 54', () => {
    const path = wedgePath(1);
    expect(path).toContain('A 54 54');
  });

  test('fraction 0.5 returns half circle with largeArc 0', () => {
    const path = wedgePath(0.5);
    expect(path).toContain('0 0 1');
  });

  test('fraction 0.75 returns path with largeArc 1', () => {
    const path = wedgePath(0.75);
    expect(path).toContain('1 1');
  });
});

describe('handAngle', () => {
  test('returns 0 when secsLeft is 0', () => {
    expect(handAngle(0, 1500)).toBe(0);
  });

  test('returns 360 when secsLeft equals totalSecs (full remaining)', () => {
    expect(handAngle(1500, 1500)).toBe(360);
  });

  test('returns 180 when secsLeft is half of totalSecs', () => {
    expect(handAngle(750, 1500)).toBe(180);
  });
});

describe('formatTime', () => {
  test('formats 0 seconds as 00:00', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  test('formats 90 seconds as 01:30', () => {
    expect(formatTime(90)).toBe('01:30');
  });

  test('formats 1500 seconds as 25:00', () => {
    expect(formatTime(1500)).toBe('25:00');
  });
});
