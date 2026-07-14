"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import { UserPlus, UserCheck } from "lucide-react";
import { toast } from "sonner";

interface FollowButtonProps {
  authorId: string;
  authorName: string;
}

export function FollowButton({ authorId, authorName }: FollowButtonProps) {
  const { user } = useAuthStore();
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    async function check() {
      if (!user || user.id === authorId) {
        setLoading(false);
        return;
      }
      const supabase = createClient();
      const { data } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_id", user.id)
        .eq("following_id", authorId)
        .maybeSingle();
      setFollowing(!!data);
      setLoading(false);
    }
    check();
  }, [user, authorId]);

  const toggle = useCallback(async () => {
    if (!user) {
      toast.error("请先登录");
      return;
    }
    if (user.id === authorId) return;
    if (toggling) return;

    setToggling(true);
    const supabase = createClient();
    const wasFollowing = following;

    setFollowing(!wasFollowing);

    if (wasFollowing) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", user.id)
        .eq("following_id", authorId);
      if (error) {
        setFollowing(true);
        toast.error("取消关注失败");
      }
    } else {
      const { error } = await supabase
        .from("follows")
        .insert({ follower_id: user.id, following_id: authorId });
      if (error) {
        setFollowing(false);
        toast.error("关注失败");
      } else {
        toast.success(`已关注 ${authorName}`);
      }
    }

    setToggling(false);
  }, [user, authorId, authorName, following, toggling]);

  // Hide if viewing own profile or not logged in
  if (!user || user.id === authorId) return null;

  return (
    <Button
      variant={following ? "default" : "outline"}
      size="sm"
      className="gap-2"
      onClick={toggle}
      disabled={loading || toggling}
    >
      {following ? (
        <>
          <UserCheck className="h-4 w-4" />
          已关注
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4" />
          关注
        </>
      )}
    </Button>
  );
}
