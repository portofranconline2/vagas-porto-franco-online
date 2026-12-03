"use client";

import { motion } from "framer-motion";
import { CountUp } from "@/components/CountUp";
import type { PublicStats } from "@/services/jobs";

const ITEMS: { key: keyof PublicStats; label: string }[] = [
  { key: "jobs", label: "Vagas abertas" },
  { key: "companies", label: "Empresas cadastradas" },
  { key: "candidates", label: "Candidatos cadastrados" },
  { key: "applications", label: "Candidaturas realizadas" },
];

/**
 * Estatísticas reais, com contador e barras proporcionais entre si.
 * Zero é exibido como zero: nunca há números de exemplo.
 */
export function StatsBar({ stats }: { stats: PublicStats }) {
  const maior = Math.max(1, ...ITEMS.map((item) => stats[item.key]));
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {ITEMS.map((item) => {
        const valor = stats[item.key];
        const largura = `${(valor / maior) * 100}%`;
        return (
          <div key={item.key} className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md">
            <dt className="text-xs font-medium text-muted">{item.label}</dt>
            <dd className="mt-1 text-2xl font-extrabold text-brand-blue-dark tabular-nums">
              <CountUp value={valor} />
            </dd>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-green"
                initial={{ width: 0 }}
                whileInView={{ width: largura }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        );
      })}
    </dl>
  );
}
