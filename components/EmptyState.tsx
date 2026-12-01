import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  text: string;
  action?: ReactNode;
}

export function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <p className="text-lg font-bold text-ink">{title}</p>
      <p className="max-w-md text-sm text-muted">{text}</p>
      {action}
    </div>
  );
}
