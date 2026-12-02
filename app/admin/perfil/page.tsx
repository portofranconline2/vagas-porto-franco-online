"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRequireRole } from "@/lib/use-require-role";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { getCities, type CityRow } from "@/services/cities";

const field = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink focus:border-brand-blue";
const label = "text-xs font-semibold uppercase tracking-wide text-muted";

interface Aviso {
  tipo: "ok" | "erro";
  texto: string;
}

function AvisoBox({ aviso }: { aviso: Aviso | null }) {
  if (!aviso) return null;
  const ok = aviso.tipo === "ok";
  return (
    <p role={ok ? "status" : "alert"} className={`rounded-lg px-4 py-3 text-sm font-medium ${ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
      {aviso.texto}
    </p>
  );
}

export default function AdminPerfilPage() {
  const user = useRequireRole(["admin"], "/admin/perfil/");
  const [cities, setCities] = useState<CityRow[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [perfil, setPerfil] = useState({ full_name: "", phone: "", whatsapp: "", city_id: "" });
  const [avisoPerfil, setAvisoPerfil] = useState<Aviso | null>(null);
  const [avisoSenha, setAvisoSenha] = useState<Aviso | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    document.title = "Meu perfil | Painel admin";
    getCities().then(setCities);
  }, []);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    supabase
      .from("profiles")
      .select("full_name, phone, whatsapp, city_id")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
        setPerfil({
          full_name: data?.full_name ?? "",
          phone: data?.phone ?? "",
          whatsapp: data?.whatsapp ?? "",
          city_id: data?.city_id ? String(data.city_id) : "",
        });
        setCarregado(true);
      });
    return () => {
      alive = false;
    };
  }, [user]);

  if (!user) return <p className="text-sm text-muted">Verificando acesso…</p>;

  async function salvarPerfil(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase || !user) return;
    const nome = perfil.full_name.trim();
    if (nome.length < 3) {
      setAvisoPerfil({ tipo: "erro", texto: "Informe o nome com pelo menos 3 letras." });
      return;
    }
    setSalvando(true);
    const cityId = Number.parseInt(perfil.city_id, 10);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: nome.slice(0, 120),
        phone: perfil.phone.trim().slice(0, 20) || null,
        whatsapp: perfil.whatsapp.trim().slice(0, 20) || null,
        city_id: Number.isFinite(cityId) ? cityId : null,
      })
      .eq("id", user.id);
    setSalvando(false);
    setAvisoPerfil(error ? { tipo: "erro", texto: error.message } : { tipo: "ok", texto: "Perfil salvo." });
  }

  async function trocarSenha(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const nova = String(form.get("nova") ?? "");
    const confirma = String(form.get("confirma") ?? "");
    if (nova.length < 8) {
      setAvisoSenha({ tipo: "erro", texto: "A nova senha precisa ter pelo menos 8 caracteres." });
      return;
    }
    if (nova !== confirma) {
      setAvisoSenha({ tipo: "erro", texto: "As duas senhas não são iguais." });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: nova });
    if (error) {
      setAvisoSenha({ tipo: "erro", texto: error.message });
      return;
    }
    e.currentTarget.reset();
    setAvisoSenha({ tipo: "ok", texto: "Senha alterada. Use a nova senha na próxima entrada." });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Meu perfil</h1>
        <p className="mt-1 text-sm text-muted">Altere seus dados e sua senha de acesso ao painel. Conta: {user.email}</p>
      </div>

      <section aria-labelledby="dados-titulo" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="dados-titulo" className="mb-4 text-lg font-bold text-ink">Dados do administrador</h2>
        <AvisoBox aviso={avisoPerfil} />
        {!carregado && <p className="text-sm text-muted">Carregando dados…</p>}
        {carregado && (
          <form onSubmit={salvarPerfil} className="mt-3 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="full_name">Nome</label>
              <input id="full_name" value={perfil.full_name} onChange={(e) => setPerfil({ ...perfil, full_name: e.target.value })} maxLength={120} required className={field} /></div>
            <div className="flex flex-col gap-1.5"><label className={label} htmlFor="phone">Telefone</label>
              <input id="phone" type="tel" value={perfil.phone} onChange={(e) => setPerfil({ ...perfil, phone: e.target.value })} maxLength={20} placeholder="(99) 99999-9999" className={field} /></div>
            <div className="flex flex-col gap-1.5"><label className={label} htmlFor="whatsapp">WhatsApp</label>
              <input id="whatsapp" type="tel" value={perfil.whatsapp} onChange={(e) => setPerfil({ ...perfil, whatsapp: e.target.value })} maxLength={20} placeholder="(99) 99999-9999" className={field} /></div>
            <div className="flex flex-col gap-1.5 sm:col-span-2"><label className={label} htmlFor="city_id">Cidade</label>
              <select id="city_id" value={perfil.city_id} onChange={(e) => setPerfil({ ...perfil, city_id: e.target.value })} className={field}>
                <option value="">Escolha</option>
                {cities.map((c) => <option key={c.id} value={c.id}>{c.name} - {c.state}</option>)}
              </select></div>
            <button type="submit" disabled={salvando} className="h-11 rounded-xl bg-brand-blue text-sm font-bold text-white hover:bg-brand-blue-dark disabled:opacity-60 sm:col-span-2">
              {salvando ? "Salvando…" : "Salvar meus dados"}
            </button>
          </form>
        )}
      </section>

      <section aria-labelledby="senha-titulo" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="senha-titulo" className="mb-4 text-lg font-bold text-ink">Trocar senha</h2>
        <AvisoBox aviso={avisoSenha} />
        <form onSubmit={trocarSenha} className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="nova">Nova senha (mínimo 8)</label>
            <input id="nova" name="nova" type="password" minLength={8} required autoComplete="new-password" className={field} /></div>
          <div className="flex flex-col gap-1.5"><label className={label} htmlFor="confirma">Repita a nova senha</label>
            <input id="confirma" name="confirma" type="password" minLength={8} required autoComplete="new-password" className={field} /></div>
          <button type="submit" className="h-11 rounded-xl bg-brand-green text-sm font-bold text-ink hover:bg-brand-green-dark hover:text-white sm:col-span-2">Trocar senha</button>
        </form>
      </section>
    </div>
  );
}
