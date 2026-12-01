import type { PublicStats } from "@/services/jobs";

const ITEMS: { key: keyof PublicStats; label: string }[] = [
  { key: "jobs", label: "Vagas abertas" },
  { key: "companies", label: "Empresas cadastradas" },
  { key: "candidates", label: "Candidatos cadastrados" },
  { key: "applications", label: "Candidaturas realizadas" },
];

/** Estatísticas reais. Zero é exibido como zero: nunca há números de exemplo. */
export function StatsBar({ stats }: { stats: PublicStats }) {
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {ITEMS.map((item) => (
        <div key={item.key} className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200">
          <dt className="text-xs font-medium text-muted">{item.label}</dt>
          <dd className="mt-1 text-2xl font-extrabold text-brand-blue-dark tabular-nums">
            {stats[item.key].toLocaleString("pt-BR")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
