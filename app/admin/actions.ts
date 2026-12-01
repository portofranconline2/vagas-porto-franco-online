"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { mergeSiteContent, contentFromForm, SITE_CONTENT_KEYS } from "@/lib/site-content";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const JOB_STATUS = ["PENDING", "APPROVED", "PAUSED", "CLOSED", "REJECTED", "CHANGES_REQUESTED", "SUSPENDED"] as const;
const COMPANY_STATUS = ["PENDENTE", "APROVADA", "VERIFIED", "REJEITADA", "SUSPENSA"] as const;

function text(form: FormData, name: string): string {
  const v = form.get(name);
  return typeof v === "string" ? v : "";
}

async function logAction(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  adminId: string,
  action: string,
  table: string,
  id: string,
  details: Record<string, unknown>,
) {
  await supabase.from("admin_actions").insert({
    admin_id: adminId,
    action,
    target_table: table,
    target_id: id,
    details,
  });
}

/** Envia uma imagem para o bucket site-media e devolve a URL pública. Retorna null se vazio. */
async function uploadImage(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  file: FormDataEntryValue | null,
  folder: string,
): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Formato de imagem não permitido. Use PNG, JPG ou WEBP.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Imagem maior que 5 MB.");

  const path = `${folder}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("site-media").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(`Falha ao enviar imagem: ${error.message}`);
  return supabase.storage.from("site-media").getPublicUrl(path).data.publicUrl;
}

/** Salva textos, cores, destaque da marca e fotos do site. */
export async function saveSiteContentAction(formData: FormData) {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/conteudo?erro=configuracao");

  const { data: rows } = await supabase.from("settings").select("key, value").like("key", "site.%");
  const current = mergeSiteContent((rows ?? []) as { key: string; value: unknown }[]);

  let heroImage: string | null;
  let logo: string | null;
  try {
    heroImage = await uploadImage(supabase, formData.get("hero_image"), "site/hero");
    logo = await uploadImage(supabase, formData.get("brand_logo"), "site/logo");
  } catch (e) {
    redirect(`/admin/conteudo?erro=${encodeURIComponent((e as Error).message)}`);
  }

  const values = contentFromForm(formData, current) as Record<string, Record<string, unknown>>;
  if (heroImage) values[SITE_CONTENT_KEYS.hero].imageUrl = heroImage;
  if (logo) values[SITE_CONTENT_KEYS.brand].logoUrl = logo;

  for (const key of Object.keys(values)) {
    const { error } = await supabase.from("settings").update({ value: values[key] }).eq("key", key);
    if (error) redirect(`/admin/conteudo?erro=${encodeURIComponent(error.message)}`);
  }

  await logAction(supabase, admin.id, "conteudo.salvar", "settings", "site.*", { chaves: Object.keys(values) });
  revalidatePath("/", "layout");
  redirect("/admin/conteudo?ok=1");
}

export async function setJobStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!UUID.test(id) || !(JOB_STATUS as readonly string[]).includes(status)) redirect("/admin/vagas?erro=dados");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/vagas?erro=configuracao");

  const patch: Record<string, unknown> = { status };
  if (status === "APPROVED") patch.published_at = new Date().toISOString();
  const { error } = await supabase.from("jobs").update(patch).eq("id", id);
  if (error) redirect(`/admin/vagas?erro=${encodeURIComponent(error.message)}`);

  await logAction(supabase, admin.id, `vaga.${status.toLowerCase()}`, "jobs", id, {});
  revalidatePath("/", "layout");
  revalidatePath("/admin/vagas");
  redirect("/admin/vagas?ok=1");
}

export async function toggleJobFeaturedAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = text(formData, "id");
  if (!UUID.test(id)) redirect("/admin/vagas?erro=dados");
  const featured = text(formData, "featured") === "true";

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/vagas?erro=configuracao");

  const { error } = await supabase.from("jobs").update({ featured }).eq("id", id);
  if (error) redirect(`/admin/vagas?erro=${encodeURIComponent(error.message)}`);

  await logAction(supabase, admin.id, featured ? "vaga.destacar" : "vaga.remover_destaque", "jobs", id, {});
  revalidatePath("/", "layout");
  redirect("/admin/vagas?ok=1");
}

export async function setCompanyStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!UUID.test(id) || !(COMPANY_STATUS as readonly string[]).includes(status)) redirect("/admin/empresas?erro=dados");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/empresas?erro=configuracao");

  const { error } = await supabase
    .from("companies")
    .update({ status, is_verified: status === "VERIFIED" })
    .eq("id", id);
  if (error) redirect(`/admin/empresas?erro=${encodeURIComponent(error.message)}`);

  await logAction(supabase, admin.id, `empresa.${status.toLowerCase()}`, "companies", id, {});
  revalidatePath("/", "layout");
  redirect("/admin/empresas?ok=1");
}
