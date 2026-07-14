"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { toast } from "sonner";

interface LikeButtonProps {
  exhibitionId: string;
  initialCount: number;
}

export function LikeButton({ exhibitionId, initialCount }: LikeButtonProps) {
  const { user } = useAuthStore();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    async function checkLike() {
      if (!user) {
        setLoading(false);
        return;
      }
      const supabase = createClient();
      const { data } = await supabase
        .from("likes")
        .select("id")
        .eq("user_id", user.id)
        .eq("exhibition_id", exhibitionId)
        .maybeSingle();
      setLiked(!!data);
      setLoading(false);
    }
    checkLike();
  }, [user, exhibitionId]);

  const toggle = useCallback(async () => {
    if (!user) {
      toast.error("请先登录");
      return;
    }
    if (toggling) return;

    setToggling(true);
    const supabase = createClient();

    // Optimistic update
    const wasLiked = liked;
    setLiked(!wasLiked);
    setCount((c) => (wasLiked ? c - 1 : c + 1));

    if (wasLiked) {
      const { error } = await supabase
        .from("likes")
        .delete()
        .eq("user_id", user.id)
        .eq("exhibition_id", exhibitionId);
      if (error) {
        setLiked(true);
        setCount((c) => c + 1);
      }
    } else {
      const { error } = await supabase
        .from("likes")
        .insert({ user_id: user.id, exhibition_id: exhibitionId });
      if (error) {
        setLiked(false);
        setCount((c) => c - 1);
      }
    }

    setToggling(false);
  }, [user, exhibitionId, liked, toggling]);

  return (
    <Button
      variant={liked ? "default" : "outline"}
      className="gap-2"
      onClick={toggle}
      disabled={loading || toggling}
    >
      <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
      点赞 ({count})
    </Button>
  );
}
