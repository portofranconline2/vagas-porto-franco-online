import { setCompanyStatusAction } from "@/app/admin/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  PENDENTE: "Aguardando aprovação",
  APROVADA: "Aprovada",
  VERIFIED: "Verificada",
  REJEITADA: "Rejeitada",
  SUSPENSA: "Suspensa",
};

const ACTIONS: { status: string; label: string }[] = [
  { status: "APROVADA", label: "Aprovar" },
  { status: "VERIFIED", label: "Verificar" },
  { status: "REJEITADA", label: "Rejeitar" },
  { status: "SUSPENSA", label: "Suspender" },
];

export default async function AdminEmpresas({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: companies } = supabase
    ? await supabase.from("companies").select("id, trade_name, legal_name, status, is_verified").order("created_at", { ascending: false }).limit(100)
    : { data: [] };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold text-ink">Empresas</h1>
      {ok && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">Alteração salva.</p>}
      {erro && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{erro}</p>}

      {(companies ?? []).length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-muted">Nenhuma empresa cadastrada ainda.</p>
      )}

      <ul className="flex flex-col gap-3">
        {(companies ?? []).map((co) => (
          <li key={co.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-bold text-ink">{co.trade_name}</p>
              <p className="text-sm text-muted">{co.legal_name} · <span className="font-semibold text-ink">{STATUS_LABEL[co.status] ?? co.status}</span></p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ACTIONS.filter((a) => a.status !== co.status).map((a) => (
                <form key={a.status} action={setCompanyStatusAction}>
                  <input type="hidden" name="id" value={co.id} />
                  <input type="hidden" name="status" value={a.status} />
                  <button type="submit" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-ink hover:border-brand-blue">{a.label}</button>
                </form>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
