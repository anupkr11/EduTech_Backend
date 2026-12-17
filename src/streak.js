const dayMs = 86400000;
export const indiaDay = (time = Date.now()) =>
  Math.floor((time + 19800000) / dayMs);
export function streak(days, today = indiaDay()) {
  const active = new Set(days);
  const studied = active.has(today);
  let count = 0;
  for (let day = studied ? today : today - 1; active.has(day); day--) count++;
  return {
    count,
    studied,
    week: Array.from({ length: 7 }, (_, i) => active.has(today - 6 + i)),
    today,
  };
}
