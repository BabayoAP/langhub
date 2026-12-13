/** A seeded random for repeatable tests (Park-Miller). */
export function seeded(seed = 7) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}
