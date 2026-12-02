import { getBrowserSupabase } from "@/lib/supabase/browser";

export interface CityRow {
  id: number;
  name: string;
  state: string;
}

/** Cidades cadastradas no banco (usadas nos formulários que gravam o ID da cidade). */
export async function getCities(): Promise<CityRow[]> {
  const supabase = getBrowserSupabase();
  if (!supabase) return [];
  const { data } = await supabase.from("cities").select("id, name, state").order("name");
  return (data ?? []) as CityRow[];
}
