import type { ReactNode } from "react";
import { cardClass } from "@/lib/adminUi";

export function AdminTable({ children }: { children: ReactNode }) {
  return (
    <div className={`${cardClass} overflow-hidden`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">{children}</table>
      </div>
    </div>
  );
}

export function AdminTableHead({ children }: { children: ReactNode }) {
  return (
    <thead>
      <tr className="bg-admin-bg text-xs font-semibold uppercase tracking-wide text-admin-ink-subtle">{children}</tr>
    </thead>
  );
}

export function AdminTableRow({ children }: { children: ReactNode }) {
  return <tr className="border-t border-admin-border hover:bg-admin-bg/60 transition-colors">{children}</tr>;
}

export function AdminTableCell({
  children,
  align = "left",
  header = false,
}: {
  children?: ReactNode;
  align?: "left" | "right";
  header?: boolean;
}) {
  const alignClass = align === "right" ? "text-right" : "text-left";
  if (header) {
    return <th className={`py-3 px-4 ${alignClass}`}>{children}</th>;
  }
  return <td className={`py-3 px-4 ${alignClass}`}>{children}</td>;
}
