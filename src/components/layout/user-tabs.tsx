"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExhibitionCard } from "@/components/exhibition/exhibition-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ExhibitionWithArtworks } from "@/types";

interface FollowedUser {
  id: string;
  username: string;
  avatar_url: string | null;
}

interface UserTabsProps {
  exhibitions: ExhibitionWithArtworks[];
  favoritedExhibitions: ExhibitionWithArtworks[];
  following: FollowedUser[];
  onTabChange?: () => void;
}

export function UserTabs({
  exhibitions,
  favoritedExhibitions,
  following,
}: UserTabsProps) {
  const [tab, setTab] = useState("exhibitions");

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="mb-6">
        <TabsTrigger value="exhibitions">
          展览 ({exhibitions.length})
        </TabsTrigger>
        <TabsTrigger value="favorites">
          收藏 ({favoritedExhibitions.length})
        </TabsTrigger>
        <TabsTrigger value="following">
          关注 ({following.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="exhibitions">
        {exhibitions.length === 0 ? (
          <p className="text-center text-zinc-400 py-16">还没有发布展览</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {exhibitions.map((exhibition) => (
              <ExhibitionCard key={exhibition.id} exhibition={exhibition} />
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="favorites">
        {favoritedExhibitions.length === 0 ? (
          <p className="text-center text-zinc-400 py-16">还没有收藏展览</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoritedExhibitions.map((exhibition) => (
              <ExhibitionCard key={exhibition.id} exhibition={exhibition} />
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="following">
        {following.length === 0 ? (
          <p className="text-center text-zinc-400 py-16">还没有关注任何人</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {following.map((user) => (
              <Link
                key={user.id}
                href={`/user/${user.id}`}
                className="flex flex-col items-center gap-2 p-4 rounded-lg border hover:bg-zinc-50 transition-colors"
              >
                <Avatar className="h-14 w-14">
                  <AvatarImage src={user.avatar_url || undefined} />
                  <AvatarFallback>
                    {(user.username || "U").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-center line-clamp-1">
                  {user.username}
                </span>
              </Link>
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
