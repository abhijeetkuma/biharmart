import Link from "next/link";
import { cardClass, primaryButtonClass } from "@/lib/adminUi";

export default function EmptyState({
  message,
  action,
}: {
  message: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className={`${cardClass} p-10 text-center text-admin-ink-subtle`}>
      <p>{message}</p>
      {action && (
        <Link href={action.href} className={`${primaryButtonClass} mt-4 inline-flex`}>
          {action.label}
        </Link>
      )}
    </div>
  );
}
