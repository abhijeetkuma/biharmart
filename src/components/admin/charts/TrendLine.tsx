const WIDTH = 480;
const HEIGHT = 140;
const PAD_X = 8;
const PAD_TOP = 16;
const PAD_BOTTOM = 24;

export default function TrendLine({ points }: { points: { date: string; value: number }[] }) {
  if (points.length === 0) return null;

  const plotWidth = WIDTH - PAD_X * 2;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const maxValue = Math.max(1, ...points.map((p) => p.value));

  const coords = points.map((p, i) => {
    const x = PAD_X + (points.length === 1 ? 0 : (i / (points.length - 1)) * plotWidth);
    const y = PAD_TOP + plotHeight - (p.value / maxValue) * plotHeight;
    return { x, y, value: p.value };
  });

  const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const last = coords[coords.length - 1];
  const gridLines = [0, 0.5, 1].map((t) => PAD_TOP + plotHeight * t);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-auto" role="img" aria-label="Trend over time">
      {gridLines.map((y) => (
        <line
          key={y}
          x1={PAD_X}
          x2={WIDTH - PAD_X}
          y1={y}
          y2={y}
          stroke="var(--admin-border)"
          strokeWidth={1}
        />
      ))}
      <path d={path} fill="none" stroke="var(--admin-accent)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r={4} fill="var(--admin-accent)" />
      <text
        x={Math.max(PAD_X, last.x - 24)}
        y={Math.max(10, last.y - 8)}
        fontSize={11}
        fontWeight={600}
        fill="var(--admin-ink)"
      >
        {last.value}
      </text>
      <text x={PAD_X} y={HEIGHT - 6} fontSize={10} fill="var(--admin-ink-subtle)">
        {points[0].date}
      </text>
      <text x={WIDTH - PAD_X} y={HEIGHT - 6} fontSize={10} fill="var(--admin-ink-subtle)" textAnchor="end">
        {points[points.length - 1].date}
      </text>
    </svg>
  );
}
