import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// POST /api/exhibitions — 创建展览
export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, template, artworks } = body;

    if (!title || !artworks || artworks.length === 0) {
      return NextResponse.json(
        { error: "请填写展览标题并上传至少一件作品" },
        { status: 400 }
      );
    }

    // 1. 创建展览
    const { data: exhibition, error: exhibitionError } = await supabase
      .from("exhibitions")
      .insert({
        user_id: user.id,
        title,
        description: description || "",
        template: template || "simple",
        status: "published",
      })
      .select()
      .single();

    if (exhibitionError) throw exhibitionError;

    // 2. 创建展品
    const artworksToInsert = artworks.map(
      (artwork: { title: string; description: string; image_url: string }, index: number) => ({
        exhibition_id: exhibition.id,
        title: artwork.title,
        description: artwork.description || "",
        image_url: artwork.image_url,
        sort_order: index,
      })
    );

    const { error: artworksError } = await supabase
      .from("artworks")
      .insert(artworksToInsert);

    if (artworksError) throw artworksError;

    return NextResponse.json({ id: exhibition.id }, { status: 201 });
  } catch (error) {
    console.error("Create exhibition error:", error);
    return NextResponse.json(
      { error: "创建展览失败，请稍后重试" },
      { status: 500 }
    );
  }
}
