export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function elapsedPercent(startDate: string | null, finishDate: string | null, now: Date = new Date()): number | null {
  if (!startDate || !finishDate) return null;
  const start = new Date(startDate).getTime();
  const finish = new Date(finishDate).getTime();
  if (Number.isNaN(start) || Number.isNaN(finish) || finish <= start) return null;

  const fraction = (now.getTime() - start) / (finish - start);
  return clamp(fraction, 0, 1) * 100;
}
