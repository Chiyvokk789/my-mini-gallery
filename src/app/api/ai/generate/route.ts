import { NextResponse } from "next/server";
import { generateExhibitionCopy } from "@/lib/ai/deepseek";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const { idea, artworkNames } = await request.json();

    if (!artworkNames || artworkNames.length === 0) {
      return NextResponse.json(
        { error: "请先上传作品" },
        { status: 400 }
      );
    }

    const result = await generateExhibitionCopy(idea || "", artworkNames);

    return NextResponse.json(result);
  } catch (error) {
    console.error("AI generate error:", error);
    return NextResponse.json(
      { error: "AI 生成失败，请稍后重试" },
      { status: 500 }
    );
  }
}
