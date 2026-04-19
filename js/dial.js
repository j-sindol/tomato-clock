// js/dial.js

// Convert degrees to radians
export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

// Given a fraction (0 to 1) of elapsed time, compute the SVG path for the wedge.
// fraction = (totalSecs - secsLeft) / totalSecs
// Returns an SVG path string.
export function wedgePath(fraction) {
  const cx = 60, cy = 60, r = 54;
  // Clamp fraction
  const f = Math.max(0, Math.min(1, fraction));

  // Special case: full circle (fraction >= 1)
  if (f >= 1) {
    // Full circle as two arcs
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.001} ${cy - r} Z`;
  }

  // Angle in radians: start at -90deg (top), sweep clockwise
  const startAngle = degToRad(-90);
  const endAngle = startAngle + f * 2 * Math.PI;

  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);

  const largeArc = f > 0.5 ? 1 : 0;

  return `M ${cx} ${cy} L ${x1.toFixed(3)} ${y1.toFixed(3)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z`;
}

// Given secsLeft and totalSecs, compute the angle (in degrees) for the clock hand.
// 0° = 12 o'clock, increases clockwise.
// hand points to the remaining time position (same as end of empty arc).
export function handAngle(secsLeft, totalSecs) {
  if (totalSecs === 0) return 0;
  const fraction = secsLeft / totalSecs;  // remaining fraction
  return fraction * 360;  // 0° at top (12 o'clock), full circle = all remaining
}

// Format seconds as "MM:SS" string
export function formatTime(secsLeft) {
  const m = Math.floor(secsLeft / 60);
  const s = secsLeft % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const _exports = { degToRad, wedgePath, handAngle, formatTime };
if (typeof module !== 'undefined') {
  module.exports = _exports;
} else {
  Object.assign(window, _exports);
}
