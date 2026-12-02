"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDate } from "@/lib/format";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { useRequireRole } from "@/lib/use-require-role";
import { getCities, type CityRow } from "@/services/cities";

interface CandidatoRow {
  id: string;
  full_name: string;
  phone: string | null;
  whatsapp: string | null;
  city_id: number | null;
  created_at: string;
  resume_path: string | null;
  resume_size_bytes: number | null;
}

function kb(bytes: number | null): string {
  if (!bytes) return "";
  return `${Math.round(bytes / 1024)} KB`;
}

export default function AdminCandidatos() {
  const user = useRequireRole(["admin"], "/admin/candidatos/");
  const [linhas, setLinhas] = useState<CandidatoRow[] | null>(null);
  const [cidades, setCidades] = useState<CityRow[]>([]);
  const [busca, setBusca] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Candidatos | Painel admin";
    getCities().then(setCidades);
  }, []);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    (async () => {
      const { data: perfis } = await supabase
        .from("profiles")
        .select("id, full_name, phone, whatsapp, city_id, created_at")
        .eq("role", "candidate")
        .order("created_at", { ascending: false })
        .limit(500);
      const ids = (perfis ?? []).map((p) => p.id);
      const { data: cps } = ids.length
        ? await supabase.from("candidate_profiles").select("profile_id, resume_path, resume_size_bytes").in("profile_id", ids)
        : { data: [] };
      const porPerfil = new Map((cps ?? []).map((c) => [c.profile_id as string, c]));
      if (!alive) return;
      setLinhas(
        (perfis ?? []).map((p) => {
          const c = porPerfil.get(p.id);
          return {
            id: p.id,
            full_name: p.full_name ?? "",
            phone: p.phone,
            whatsapp: p.whatsapp,
            city_id: p.city_id,
            created_at: p.created_at,
            resume_path: (c?.resume_path as string | null) ?? null,
            resume_size_bytes: (c?.resume_size_bytes as number | null) ?? null,
          };
        }),
      );
    })();
    return () => {
      alive = false;
    };
  }, [user]);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!linhas) return [];
    if (!termo) return linhas;
    return linhas.filter((l) => l.full_name.toLowerCase().includes(termo) || (l.whatsapp ?? "").includes(termo));
  }, [linhas, busca]);

  function nomeCidade(id: number | null): string {
    const c = cidades.find((x) => x.id === id);
    return c ? `${c.name} - ${c.state}` : "";
  }

  async function abrirCurriculo(linha: CandidatoRow) {
    const supabase = getBrowserSupabase();
    if (!supabase || !linha.resume_path || !user) return;
    const { data, error } = await supabase.storage.from("resumes").createSignedUrl(linha.resume_path, 300);
    if (error || !data) {
      setAviso(`Não foi possível abrir o currículo: ${error?.message ?? "erro desconhecido"}`);
      return;
    }
    // Todo acesso ao currículo fica registrado no histórico de ações do painel.
    await supabase.from("admin_actions").insert({
      admin_id: user.id,
      action: "curriculo.visualizar",
      target_table: "candidate_profiles",
      target_id: linha.id,
      details: { nome: linha.full_name },
    });
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Candidatos</h1>
        <p className="mt-1 text-sm text-muted">
          Dados de contato e currículos dos candidatos. Cada currículo aberto fica registrado no histórico de ações.
        </p>
      </div>

      {aviso && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{aviso}</p>}

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">Buscar por nome ou WhatsApp</span>
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Ex.: Maria Silva"
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-brand-blue"
        />
      </label>

      {linhas === null && <p className="text-sm text-muted">Carregando candidatos…</p>}
      {linhas && filtradas.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-muted">Nenhum candidato encontrado.</p>
      )}

      <ul className="flex flex-col gap-3">
        {filtradas.map((l) => (
          <li key={l.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-bold text-ink">{l.full_name || "Sem nome"}</p>
              <p className="text-sm text-muted">
                {nomeCidade(l.city_id) || "Cidade não informada"} · WhatsApp: {l.whatsapp || l.phone || "não informado"} · cadastro em {formatDate(l.created_at)}
              </p>
            </div>
            {l.resume_path ? (
              <button
                type="button"
                onClick={() => abrirCurriculo(l)}
                className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-bold text-white hover:bg-brand-blue-dark"
              >
                Abrir currículo {kb(l.resume_size_bytes)}
              </button>
            ) : (
              <span className="text-sm text-muted">Sem currículo enviado</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
