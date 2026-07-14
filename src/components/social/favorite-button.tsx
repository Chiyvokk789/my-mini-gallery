"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";

interface FavoriteButtonProps {
  exhibitionId: string;
  initialCount: number;
}

export function FavoriteButton({ exhibitionId, initialCount }: FavoriteButtonProps) {
  const { user } = useAuthStore();
  const [favorited, setFavorited] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    async function check() {
      if (!user) {
        setLoading(false);
        return;
      }
      const supabase = createClient();
      const { data } = await supabase
        .from("favorites")
        .select("id")
        .eq("user_id", user.id)
        .eq("exhibition_id", exhibitionId)
        .maybeSingle();
      setFavorited(!!data);
      setLoading(false);
    }
    check();
  }, [user, exhibitionId]);

  const toggle = useCallback(async () => {
    if (!user) {
      toast.error("请先登录");
      return;
    }
    if (toggling) return;

    setToggling(true);
    const supabase = createClient();
    const wasFavorited = favorited;

    setFavorited(!wasFavorited);
    setCount((c) => (wasFavorited ? c - 1 : c + 1));

    if (wasFavorited) {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("exhibition_id", exhibitionId);
      if (error) {
        setFavorited(true);
        setCount((c) => c + 1);
      }
    } else {
      const { error } = await supabase
        .from("favorites")
        .insert({ user_id: user.id, exhibition_id: exhibitionId });
      if (error) {
        setFavorited(false);
        setCount((c) => c - 1);
      }
    }

    setToggling(false);
  }, [user, exhibitionId, favorited, toggling]);

  return (
    <Button
      variant={favorited ? "default" : "outline"}
      className="gap-2"
      onClick={toggle}
      disabled={loading || toggling}
    >
      <Bookmark className={`h-4 w-4 ${favorited ? "fill-current" : ""}`} />
      收藏 ({count})
    </Button>
  );
}
