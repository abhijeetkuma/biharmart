const TONE_FILL = {
  good: "#0ca30c",
  warning: "#fab219",
  critical: "#d03b3b",
  neutral: "#898781",
} as const;

type Segment = { label: string; value: number; tone: keyof typeof TONE_FILL };

export default function SegmentedBar({ segments }: { segments: Segment[] }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) return null;

  return (
    <div>
      <div className="flex h-6 w-full gap-0.5 overflow-hidden rounded-full">
        {segments
          .filter((s) => s.value > 0)
          .map((s) => (
            <div
              key={s.label}
              className="h-full first:rounded-l-full last:rounded-r-full"
              style={{ width: `${(s.value / total) * 100}%`, backgroundColor: TONE_FILL[s.tone] }}
              title={`${s.label}: ${s.value}`}
            />
          ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: TONE_FILL[s.tone] }} />
            <span className="text-admin-ink-muted">{s.label}</span>
            <span className="font-medium tabular-nums text-admin-ink">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
