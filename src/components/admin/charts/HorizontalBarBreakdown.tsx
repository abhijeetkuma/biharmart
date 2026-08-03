export default function HorizontalBarBreakdown({ items }: { items: { label: string; value: number }[] }) {
  if (items.length === 0) return null;

  const maxValue = Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3 text-sm">
          <div className="w-28 shrink-0 truncate text-admin-ink-muted" title={item.label}>
            {item.label}
          </div>
          <div className="flex-1 h-2.5 rounded-full bg-admin-border/60 overflow-hidden">
            <div
              className="h-full rounded-full bg-admin-accent"
              style={{ width: `${Math.max(4, (item.value / maxValue) * 100)}%` }}
            />
          </div>
          <div className="w-8 shrink-0 text-right font-medium tabular-nums text-admin-ink">{item.value}</div>
        </div>
      ))}
    </div>
  );
}
