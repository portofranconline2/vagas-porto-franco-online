import type { ReactNode } from "react";

interface ExampleBoxProps {
  title: string;
  children: ReactNode;
}

/** Caixa de exemplo: mostra como preencher, com valores reais de uma empresa fictícia. */
export function ExampleBox({ title, children }: ExampleBoxProps) {
  return (
    <aside className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-brand-green/60 bg-brand-green/5 p-5">
      <p className="text-sm font-extrabold uppercase tracking-wide text-brand-green-dark">Exemplo: {title}</p>
      <div className="text-sm text-ink">{children}</div>
    </aside>
  );
}
