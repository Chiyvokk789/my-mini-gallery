"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import Link from "next/link";

interface CommentData {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles: {
    id: string;
    username: string;
    avatar_url: string | null;
  };
}

interface CommentSectionProps {
  exhibitionId: string;
}

export function CommentSection({ exhibitionId }: CommentSectionProps) {
  const { user } = useAuthStore();
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadComments = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("comments")
      .select("*, profiles!user_id(id, username, avatar_url)")
      .eq("exhibition_id", exhibitionId)
      .order("created_at", { ascending: true });

    if (data) setComments(data as CommentData[]);
    setLoading(false);
  }, [exhibitionId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async () => {
    if (!user) {
      toast.error("请先登录");
      return;
    }
    if (!text.trim()) return;

    setSubmitting(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from("comments")
      .insert({
        user_id: user.id,
        exhibition_id: exhibitionId,
        content: text.trim(),
      })
      .select("*, profiles!user_id(id, username, avatar_url)")
      .single();

    if (error) {
      toast.error("评论失败");
    } else if (data) {
      setComments((prev) => [...prev, data as CommentData]);
      setText("");
      toast.success("评论成功");
    }

    setSubmitting(false);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg">
        评论 ({comments.length})
      </h3>

      <Separator />

      {/* Comment list */}
      {loading ? (
        <div className="flex items-center justify-center py-8 text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : comments.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-400">
          还没有评论，来说点什么吧
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <Link href={`/user/${comment.profiles.id}`}>
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarImage src={comment.profiles.avatar_url || undefined} />
                  <AvatarFallback className="text-xs">
                    {(comment.profiles.username || "U").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/user/${comment.profiles.id}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {comment.profiles.username}
                  </Link>
                  <span className="text-xs text-zinc-400">
                    {formatDistanceToNow(new Date(comment.created_at), {
                      addSuffix: true,
                      locale: zhCN,
                    })}
                  </span>
                </div>
                <p className="text-sm text-zinc-700 mt-0.5 leading-relaxed">
                  {comment.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add comment */}
      {user ? (
        <div className="flex gap-3 pt-2">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="text-xs">
              {(user.email || "U").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <Textarea
              placeholder="写下你的评论..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="resize-none text-sm"
              rows={2}
            />
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={submitting || !text.trim()}
                className="gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                发表
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center text-sm text-zinc-400 py-4">
          请登录后发表评论
        </p>
      )}
    </div>
  );
}
