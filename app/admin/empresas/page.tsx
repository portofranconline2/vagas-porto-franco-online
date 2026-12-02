"use client";

import { useEffect, useState, type FormEvent } from "react";
import { setCompanyStatusAction } from "@/app/admin/actions";
import { getBrowserSupabase } from "@/lib/supabase/browser";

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

interface CompanyAdminRow {
  id: string;
  trade_name: string;
  legal_name: string;
  status: string;
}

export default function AdminEmpresas() {
  const [companies, setCompanies] = useState<CompanyAdminRow[] | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  async function buscar(): Promise<CompanyAdminRow[] | null> {
    const supabase = getBrowserSupabase();
    if (!supabase) return null;
    const { data } = await supabase
      .from("companies")
      .select("id, trade_name, legal_name, status")
      .order("created_at", { ascending: false })
      .limit(100);
    return (data ?? []) as CompanyAdminRow[];
  }

  async function carregar() {
    const rows = await buscar();
    if (rows) setCompanies(rows);
  }

  useEffect(() => {
    let alive = true;
    buscar().then((rows) => {
      if (alive && rows) setCompanies(rows);
    });
    return () => {
      alive = false;
    };
  }, []);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = await setCompanyStatusAction(new FormData(e.currentTarget));
    setAviso(r.ok ? { tipo: "ok", texto: "Alteração salva." } : { tipo: "erro", texto: r.error ?? "Não foi possível salvar." });
    if (r.ok) carregar();
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold text-ink">Empresas</h1>
      {aviso && (
        <p role={aviso.tipo === "ok" ? "status" : "alert"} className={`rounded-lg px-4 py-3 text-sm font-medium ${aviso.tipo === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
          {aviso.texto}
        </p>
      )}

      {companies === null && <p className="text-sm text-muted">Carregando empresas…</p>}

      {companies && companies.length === 0 && (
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
                <form key={a.status} onSubmit={enviar}>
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
