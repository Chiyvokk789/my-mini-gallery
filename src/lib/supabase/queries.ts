import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ExhibitionWithArtworks } from "@/types";

// Server-side function — 用在详情页和首页 Feed
export async function getExhibition(id: string): Promise<ExhibitionWithArtworks | null> {
  const supabase = await createServerSupabaseClient();

  const { data: exhibition, error } = await supabase
    .from("exhibitions")
    .select("*, artworks(*), profiles!user_id(*)")
    .eq("id", id)
    .single();

  if (error || !exhibition) return null;

  // 增加浏览计数（不阻塞页面）
  supabase
    .from("exhibitions")
    .update({ view_count: (exhibition.view_count || 0) + 1 })
    .eq("id", id)
    .then(() => {});

  return exhibition as ExhibitionWithArtworks;
}

export async function getExhibitions({
  sort = "latest",
  limit = 12,
}: {
  sort?: "latest" | "popular";
  limit?: number;
} = {}): Promise<ExhibitionWithArtworks[]> {
  const supabase = await createServerSupabaseClient();

  const query = supabase
    .from("exhibitions")
    .select("*, artworks(*), profiles!user_id(*)")
    .eq("status", "published")
    .order(sort === "popular" ? "like_count" : "created_at", { ascending: false })
    .limit(limit);

  const { data, error } = await query;
  if (error) return [];

  return data as ExhibitionWithArtworks[];
}
