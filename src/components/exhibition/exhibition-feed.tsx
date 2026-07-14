"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { ExhibitionCard } from "./exhibition-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { ExhibitionWithArtworks } from "@/types";

export function ExhibitionFeed() {
  const [exhibitions, setExhibitions] = useState<ExhibitionWithArtworks[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<"latest" | "popular">("latest");

  const load = useCallback(async (order: "latest" | "popular") => {
    setLoading(true);
    const supabase = createClient();
    const column = order === "popular" ? "like_count" : "created_at";

    const { data } = await supabase
      .from("exhibitions")
      .select("*, artworks(*), profiles!user_id(*)")
      .eq("status", "published")
      .order(column, { ascending: false })
      .limit(20);

    if (data) setExhibitions(data as ExhibitionWithArtworks[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load(sort);
  }, [sort, load]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">发现展览</h2>
        <Tabs
          value={sort}
          onValueChange={(v) => setSort(v as "latest" | "popular")}
        >
          <TabsList>
            <TabsTrigger value="latest">最新</TabsTrigger>
            <TabsTrigger value="popular">热门</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-zinc-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : exhibitions.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-zinc-400 mb-2">还没有展览</p>
          <p className="text-sm text-zinc-300">成为第一个策展的人吧</p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={sort}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {exhibitions.map((exhibition) => (
              <ExhibitionCard key={exhibition.id} exhibition={exhibition} />
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
