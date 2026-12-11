/** A round number at or above n, so a chart axis reads 5, 10, 20, 50, 100… */
export function niceMax(n: number) {
  if (n <= 5) return 5;
  const step = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 5, 10].map((m) => m * step).find((v) => v >= n)!;
}
