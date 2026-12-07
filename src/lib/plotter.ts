export function plotPath(
  waveA: number,
  waveB: number,
  phaseDegrees: number,
  radius = 230,
  steps = 720,
) {
  const phase = (phaseDegrees * Math.PI) / 180;
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const t = (index / steps) * Math.PI * 2;
    const x = Math.sin(waveA * t + phase) * radius;
    const y = Math.sin(waveB * t) * radius;
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return points.join("");
}
