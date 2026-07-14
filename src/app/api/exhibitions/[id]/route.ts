import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// DELETE /api/exhibitions/[id]
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    // Verify ownership
    const { data: exhibition } = await supabase
      .from("exhibitions")
      .select("user_id")
      .eq("id", id)
      .single();

    if (!exhibition || exhibition.user_id !== user.id) {
      return NextResponse.json({ error: "无权删除" }, { status: 403 });
    }

    const { error } = await supabase
      .from("exhibitions")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete exhibition error:", error);
    return NextResponse.json(
      { error: "删除失败，请稍后重试" },
      { status: 500 }
    );
  }
}
