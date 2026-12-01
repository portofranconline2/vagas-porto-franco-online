import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getSiteUrl, getSupabaseConfig } from "@/lib/env";
import { CATEGORY_OPTIONS } from "@/lib/reference";

export const revalidate = 3600;

/** Sitemap com páginas estáticas e todas as vagas públicas (aprovadas e dentro do prazo, via RLS). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/vagas`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/privacidade`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/termos`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...CATEGORY_OPTIONS.map((c) => ({
      url: `${base}/vagas?categoria=${c.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
  ];

  const config = getSupabaseConfig();
  if (!config) return staticPages;

  const client = createClient(config.url, config.anonKey, { auth: { persistSession: false } });
  const { data } = await client
    .from("jobs")
    .select("slug, updated_at")
    .eq("status", "APPROVED")
    .order("updated_at", { ascending: false })
    .limit(5000);

  const jobPages: MetadataRoute.Sitemap = (data ?? []).map((job: { slug: string; updated_at: string }) => ({
    url: `${base}/vagas/${job.slug}`,
    lastModified: new Date(job.updated_at),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...jobPages];
}
