"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store/auth-store";
import { ArrowRight, Sparkles } from "lucide-react";

export function HeroActions() {
  const { user, loading } = useAuthStore();

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3">
        <div className="h-12 w-32 bg-zinc-100 rounded-md animate-pulse" />
        <div className="h-12 w-24 bg-zinc-100 rounded-md animate-pulse" />
      </div>
    );
  }

  // Logged in: "开始策展" → /create, no need for "登录" button
  if (user) {
    return (
      <div className="flex items-center justify-center gap-3">
        <Link href="/create">
          <Button size="lg" className="gap-2 text-base">
            <Sparkles className="h-4 w-4" />
            开始策展
          </Button>
        </Link>
        <Link href={`/user/${user.id}`}>
          <Button variant="outline" size="lg" className="text-base">
            我的展览 <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    );
  }

  // Not logged in: "开始策展" → /register, show "登录" button
  return (
    <div className="flex items-center justify-center gap-3">
      <Link href="/register">
        <Button size="lg" className="gap-2 text-base">
          开始策展 <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
      <Link href="/login">
        <Button variant="outline" size="lg" className="text-base">
          登录
        </Button>
      </Link>
    </div>
  );
}
