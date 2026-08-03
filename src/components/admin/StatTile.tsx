import { cardClass } from "@/lib/adminUi";

const TONE_TEXT = {
  good: "text-[#0ca30c]",
  warning: "text-[#9a6b00]",
  critical: "text-[#d03b3b]",
  neutral: "text-admin-ink",
} as const;

export default function StatTile({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number | string;
  tone?: keyof typeof TONE_TEXT;
}) {
  return (
    <div className={`${cardClass} p-5`}>
      <p className="text-sm font-medium text-admin-ink-subtle">{label}</p>
      <p className={`mt-2 text-3xl font-semibold tabular-nums ${TONE_TEXT[tone]}`}>{value}</p>
    </div>
  );
}
