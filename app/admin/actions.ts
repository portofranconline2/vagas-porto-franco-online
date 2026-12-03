import { guard } from "@/lib/session";
import { contentFromForm, mergeSiteContent, SITE_CONTENT_KEYS } from "@/lib/site-content";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import type { SupabaseClient } from "@supabase/supabase-js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const JOB_STATUS = ["PENDING", "APPROVED", "PAUSED", "CLOSED", "REJECTED", "CHANGES_REQUESTED", "SUSPENDED"] as const;
const COMPANY_STATUS = ["PENDENTE", "APROVADA", "VERIFIED", "REJEITADA", "SUSPENSA"] as const;

type Result = { ok: true } | { ok: false; error: string };

function text(form: FormData, name: string): string {
  const v = form.get(name);
  return typeof v === "string" ? v : "";
}

/** Garante que quem chama é admin. A checagem real também acontece no banco (RLS e funções). */
async function requireAdminClient(): Promise<{ supabase: SupabaseClient; adminId: string } | { error: string }> {
  const g = await guard("/admin/", ["admin"]);
  if ("go" in g) return { error: "Sem permissão para esta ação." };
  const supabase = getBrowserSupabase();
  if (!supabase) return { error: "Serviço indisponível no momento." };
  return { supabase, adminId: g.user.id };
}

async function logAction(
  supabase: SupabaseClient,
  adminId: string,
  action: string,
  table: string,
  id: string,
  details: Record<string, unknown>,
) {
  await supabase.from("admin_actions").insert({ admin_id: adminId, action, target_table: table, target_id: id, details });
}

/** Envia uma imagem para o bucket site-media e devolve a URL pública. Retorna null se vazio. */
async function uploadImage(supabase: SupabaseClient, file: FormDataEntryValue | null, folder: string): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Formato de imagem não permitido. Use PNG, JPG ou WEBP.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Imagem maior que 5 MB.");

  const path = `${folder}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Falha ao enviar imagem: ${error.message}`);
  return supabase.storage.from("site-media").getPublicUrl(path).data.publicUrl;
}

const VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4" };
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** Envia o vídeo de apresentação (MP4, até 50 MB) para o bucket site-media. */
async function uploadVideo(supabase: SupabaseClient, file: FormDataEntryValue | null, folder: string): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!VIDEO_TYPES[file.type]) throw new Error("Formato de vídeo não permitido. Use MP4.");
  if (file.size > MAX_VIDEO_BYTES) throw new Error("Vídeo maior que 50 MB. Comprima antes de enviar.");
  const path = `${folder}/${Date.now()}.mp4`;
  const { error } = await supabase.storage.from("site-media").upload(path, file, { contentType: "video/mp4", upsert: false });
  if (error) throw new Error(`Falha ao enviar vídeo: ${error.message}`);
  return supabase.storage.from("site-media").getPublicUrl(path).data.publicUrl;
}

/** Salva textos, cores, destaque da marca e fotos do site. */
export async function saveSiteContentAction(formData: FormData): Promise<Result> {
  const auth = await requireAdminClient();
  if ("error" in auth) return { ok: false, error: auth.error };
  const { supabase, adminId } = auth;

  const { data: rows } = await supabase.from("settings").select("key, value").like("key", "site.%");
  const current = mergeSiteContent((rows ?? []) as { key: string; value: unknown }[]);

  let heroImage: string | null;
  let logo: string | null;
  let avatar: string | null;
  let video: string | null;
  try {
    heroImage = await uploadImage(supabase, formData.get("hero_image"), "site/hero");
    logo = await uploadImage(supabase, formData.get("brand_logo"), "site/logo");
    avatar = await uploadImage(supabase, formData.get("brand_avatar"), "site/avatar");
    video = await uploadVideo(supabase, formData.get("video_file"), "site/video");
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }

  const values = contentFromForm(formData, current) as Record<string, Record<string, unknown>>;
  if (heroImage) values[SITE_CONTENT_KEYS.hero].imageUrl = heroImage;
  if (logo) values[SITE_CONTENT_KEYS.brand].logoUrl = logo;
  if (avatar) values[SITE_CONTENT_KEYS.brand].avatarUrl = avatar;
  if (video) values[SITE_CONTENT_KEYS.video].url = video;

  for (const key of Object.keys(values)) {
    const { error } = await supabase.from("settings").upsert({ key, value: values[key] }, { onConflict: "key" });
    if (error) return { ok: false, error: error.message };
  }

  await logAction(supabase, adminId, "conteudo.salvar", "settings", "site.*", { chaves: Object.keys(values) });
  return { ok: true };
}

export async function setJobStatusAction(formData: FormData): Promise<Result> {
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!UUID.test(id) || !(JOB_STATUS as readonly string[]).includes(status)) return { ok: false, error: "Dados inválidos." };

  const auth = await requireAdminClient();
  if ("error" in auth) return { ok: false, error: auth.error };
  const { supabase, adminId } = auth;

  const patch: Record<string, unknown> = { status };
  if (status === "APPROVED") {
    const agora = new Date();
    patch.published_at = agora.toISOString();
    patch.expires_at = new Date(agora.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString();
  }
  const { error } = await supabase.from("jobs").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logAction(supabase, adminId, `vaga.${status.toLowerCase()}`, "jobs", id, {});
  return { ok: true };
}

export async function toggleJobFeaturedAction(formData: FormData): Promise<Result> {
  const id = text(formData, "id");
  if (!UUID.test(id)) return { ok: false, error: "Dados inválidos." };
  const featured = text(formData, "featured") === "true";

  const auth = await requireAdminClient();
  if ("error" in auth) return { ok: false, error: auth.error };
  const { supabase, adminId } = auth;

  const { error } = await supabase.from("jobs").update({ featured }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logAction(supabase, adminId, featured ? "vaga.destacar" : "vaga.remover_destaque", "jobs", id, {});
  return { ok: true };
}

export async function setCompanyStatusAction(formData: FormData): Promise<Result> {
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!UUID.test(id) || !(COMPANY_STATUS as readonly string[]).includes(status)) return { ok: false, error: "Dados inválidos." };

  const auth = await requireAdminClient();
  if ("error" in auth) return { ok: false, error: auth.error };
  const { supabase, adminId } = auth;

  const { error } = await supabase.from("companies").update({ status, is_verified: status === "VERIFIED" }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logAction(supabase, adminId, `empresa.${status.toLowerCase()}`, "companies", id, {});
  return { ok: true };
}
