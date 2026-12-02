"use client";

import { useEffect, useState, type FormEvent } from "react";
import { setJobStatusAction, toggleJobFeaturedAction } from "@/app/admin/actions";
import { getBrowserSupabase } from "@/lib/supabase/browser";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Aguardando",
  APPROVED: "Publicada",
  PAUSED: "Pausada",
  CLOSED: "Encerrada",
  REJECTED: "Rejeitada",
  CHANGES_REQUESTED: "Ajustes pedidos",
  SUSPENDED: "Suspensa",
};

const ACTIONS: { status: string; label: string }[] = [
  { status: "APPROVED", label: "Aprovar" },
  { status: "REJECTED", label: "Rejeitar" },
  { status: "PAUSED", label: "Pausar" },
  { status: "CLOSED", label: "Encerrar" },
];

interface JobAdminRow {
  id: string;
  title: string;
  status: string;
  featured: boolean;
  company: { trade_name: string } | null;
}

export default function AdminVagas() {
  const [jobs, setJobs] = useState<JobAdminRow[] | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  async function buscar(): Promise<JobAdminRow[] | null> {
    const supabase = getBrowserSupabase();
    if (!supabase) return null;
    const { data } = await supabase
      .from("jobs")
      .select("id, title, status, featured, company:companies(trade_name)")
      .order("created_at", { ascending: false })
      .limit(100);
    return (data ?? []) as unknown as JobAdminRow[];
  }

  async function carregar() {
    const rows = await buscar();
    if (rows) setJobs(rows);
  }

  useEffect(() => {
    let alive = true;
    buscar().then((rows) => {
      if (alive && rows) setJobs(rows);
    });
    return () => {
      alive = false;
    };
  }, []);

  async function enviar(e: FormEvent<HTMLFormElement>, action: (f: FormData) => Promise<{ ok: boolean; error?: string }>) {
    e.preventDefault();
    const r = await action(new FormData(e.currentTarget));
    setAviso(r.ok ? { tipo: "ok", texto: "Alteração salva." } : { tipo: "erro", texto: r.error ?? "Não foi possível salvar." });
    if (r.ok) carregar();
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold text-ink">Vagas</h1>
      {aviso && (
        <p role={aviso.tipo === "ok" ? "status" : "alert"} className={`rounded-lg px-4 py-3 text-sm font-medium ${aviso.tipo === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
          {aviso.texto}
        </p>
      )}

      {jobs === null && <p className="text-sm text-muted">Carregando vagas…</p>}

      {jobs && jobs.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-muted">Nenhuma vaga cadastrada ainda.</p>
      )}

      <ul className="flex flex-col gap-3">
        {(jobs ?? []).map((job) => (
          <li key={job.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-bold text-ink">{job.title}</p>
              <p className="text-sm text-muted">{job.company?.trade_name ?? "Empresa"} · <span className="font-semibold text-ink">{STATUS_LABEL[job.status] ?? job.status}</span>{job.featured ? " · Destaque" : ""}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ACTIONS.filter((a) => a.status !== job.status).map((a) => (
                <form key={a.status} onSubmit={(e) => enviar(e, setJobStatusAction)}>
                  <input type="hidden" name="id" value={job.id} />
                  <input type="hidden" name="status" value={a.status} />
                  <button type="submit" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-ink hover:border-brand-blue">{a.label}</button>
                </form>
              ))}
              <form onSubmit={(e) => enviar(e, toggleJobFeaturedAction)}>
                <input type="hidden" name="id" value={job.id} />
                <input type="hidden" name="featured" value={job.featured ? "false" : "true"} />
                <button type="submit" className="rounded-lg bg-brand-green px-3 py-2 text-xs font-bold text-ink hover:bg-brand-green-dark hover:text-white">
                  {job.featured ? "Tirar destaque" : "Destacar"}
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
