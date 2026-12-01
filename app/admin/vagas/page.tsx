import { setJobStatusAction, toggleJobFeaturedAction } from "@/app/admin/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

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

export default async function AdminVagas({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: jobs } = supabase
    ? await supabase
        .from("jobs")
        .select("id, title, status, featured, published_at, company:companies(trade_name)")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold text-ink">Vagas</h1>
      {ok && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">Alteração salva.</p>}
      {erro && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{erro}</p>}

      {(jobs ?? []).length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-muted">Nenhuma vaga cadastrada ainda.</p>
      )}

      <ul className="flex flex-col gap-3">
        {(jobs ?? []).map((job) => {
          const company = job.company as unknown as { trade_name: string } | null;
          return (
            <li key={job.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-bold text-ink">{job.title}</p>
                <p className="text-sm text-muted">{company?.trade_name ?? "Empresa"} · <span className="font-semibold text-ink">{STATUS_LABEL[job.status] ?? job.status}</span>{job.featured ? " · Destaque" : ""}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {ACTIONS.filter((a) => a.status !== job.status).map((a) => (
                  <form key={a.status} action={setJobStatusAction}>
                    <input type="hidden" name="id" value={job.id} />
                    <input type="hidden" name="status" value={a.status} />
                    <button type="submit" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-ink hover:border-brand-blue">{a.label}</button>
                  </form>
                ))}
                <form action={toggleJobFeaturedAction}>
                  <input type="hidden" name="id" value={job.id} />
                  <input type="hidden" name="featured" value={job.featured ? "false" : "true"} />
                  <button type="submit" className="rounded-lg bg-brand-green px-3 py-2 text-xs font-bold text-ink hover:bg-brand-green-dark hover:text-white">
                    {job.featured ? "Tirar destaque" : "Destacar"}
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
