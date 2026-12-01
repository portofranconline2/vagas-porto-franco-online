"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cleanText } from "@/lib/validate";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_RESUME_BYTES = 5 * 1024 * 1024;

function text(form: FormData, name: string): string {
  const v = form.get(name);
  return typeof v === "string" ? v : "";
}

export async function applyToJobAction(formData: FormData) {
  const user = await requireRole("/vagas", ["candidate"]);
  const jobId = text(formData, "job_id");
  const companyId = text(formData, "company_id");
  const slug = cleanText(text(formData, "slug"), 120);
  if (!UUID.test(jobId) || !UUID.test(companyId) || !slug) redirect("/vagas");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect(`/vagas/${slug}?erro=servico`);

  const { data: profile } = await supabase
    .from("candidate_profiles")
    .select("resume_path")
    .eq("profile_id", user.id)
    .maybeSingle();

  const { error } = await supabase.from("applications").insert({
    job_id: jobId,
    company_id: companyId,
    candidate_id: user.id,
    resume_path: profile?.resume_path ?? null,
    message: cleanText(text(formData, "message"), 1000) || null,
    // Autorização explícita e por candidatura: sem marcar, a empresa não vê nome nem WhatsApp.
    contact_consent: text(formData, "contact_consent") === "on",
  });

  if (error) {
    // 23505 = candidatura duplicada (regra applications_unique_per_job)
    const motivo = error.code === "23505" ? "ja-candidatado" : "nao-foi-possivel";
    redirect(`/vagas/${slug}?erro=${motivo}`);
  }

  revalidatePath("/candidato");
  redirect(`/candidato?ok=candidatura`);
}

export async function updateProfileAction(formData: FormData) {
  const user = await requireRole("/candidato", ["candidate"]);
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/candidato?erro=servico");

  const cityId = Number.parseInt(text(formData, "city_id"), 10);
  const { error: e1 } = await supabase
    .from("profiles")
    .update({
      full_name: cleanText(text(formData, "full_name"), 120),
      phone: cleanText(text(formData, "phone"), 20) || null,
      whatsapp: cleanText(text(formData, "whatsapp"), 20) || null,
      city_id: Number.isFinite(cityId) ? cityId : null,
    })
    .eq("id", user.id);
  if (e1) redirect(`/candidato?erro=${encodeURIComponent(e1.message)}`);

  const { error: e2 } = await supabase
    .from("candidate_profiles")
    .upsert({ profile_id: user.id, professional_summary: cleanText(text(formData, "summary"), 1000) || null });
  if (e2) redirect(`/candidato?erro=${encodeURIComponent(e2.message)}`);

  revalidatePath("/candidato");
  redirect("/candidato?ok=perfil");
}

export async function uploadResumeAction(formData: FormData) {
  const user = await requireRole("/candidato", ["candidate"]);
  const file = formData.get("resume");
  if (!(file instanceof File) || file.size === 0) redirect("/candidato?erro=arquivo-vazio");
  if (file.type !== "application/pdf") redirect("/candidato?erro=somente-pdf");
  if (file.size > MAX_RESUME_BYTES) redirect("/candidato?erro=arquivo-grande");

  // Confere a assinatura do arquivo (%PDF-), e não só a extensão ou o tipo informado pelo navegador.
  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (new TextDecoder().decode(header) !== "%PDF-") redirect("/candidato?erro=somente-pdf");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/candidato?erro=servico");

  const path = `${user.id}/curriculo.pdf`;
  const { error: upErr } = await supabase.storage.from("resumes").upload(path, file, {
    contentType: "application/pdf",
    upsert: true,
  });
  if (upErr) redirect(`/candidato?erro=${encodeURIComponent(upErr.message)}`);

  const { error } = await supabase.from("candidate_profiles").upsert({
    profile_id: user.id,
    resume_path: path,
    resume_size_bytes: file.size,
  });
  if (error) redirect(`/candidato?erro=${encodeURIComponent(error.message)}`);

  revalidatePath("/candidato");
  redirect("/candidato?ok=curriculo");
}
