const STATUS_TONE = {
  good: { bg: "bg-[#0ca30c]/10", text: "text-[#0ca30c]", dot: "bg-[#0ca30c]" },
  warning: { bg: "bg-[#fab219]/15", text: "text-[#9a6b00]", dot: "bg-[#fab219]" },
  critical: { bg: "bg-[#d03b3b]/10", text: "text-[#d03b3b]", dot: "bg-[#d03b3b]" },
  neutral: { bg: "bg-admin-ink-subtle/10", text: "text-admin-ink-muted", dot: "bg-admin-ink-subtle" },
} as const;

type Tone = keyof typeof STATUS_TONE;

const LISTING_LABELS: Record<string, { label: string; tone: Tone }> = {
  A: { label: "Active", tone: "good" },
  P: { label: "Pending Approval", tone: "warning" },
  D: { label: "Inactive", tone: "neutral" },
};

const ENQUIRY_LABELS: Record<string, { label: string; tone: Tone }> = {
  A: { label: "Approved", tone: "good" },
  P: { label: "Pending", tone: "warning" },
  D: { label: "Rejected", tone: "critical" },
};

const REVIEW_LABELS: Record<string, { label: string; tone: Tone }> = {
  A: { label: "Approved", tone: "good" },
  P: { label: "Pending", tone: "warning" },
  D: { label: "Rejected", tone: "critical" },
};

export default function StatusBadge({ value, kind }: { value: string; kind: "listing" | "enquiry" | "review" }) {
  const map = kind === "enquiry" ? ENQUIRY_LABELS : kind === "review" ? REVIEW_LABELS : LISTING_LABELS;
  const entry = map[value] ?? { label: "Inactive", tone: "neutral" as Tone };
  const tone = STATUS_TONE[entry.tone];

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${tone.bg} ${tone.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      {entry.label}
    </span>
  );
}
