"use client";

import { LikeButton } from "@/components/social/like-button";
import { FavoriteButton } from "@/components/social/favorite-button";
import { FollowButton } from "@/components/social/follow-button";

interface GalleryActionsProps {
  exhibitionId: string;
  authorId: string;
  authorName: string;
  likeCount: number;
  favoriteCount: number;
}

export function GalleryActions({
  exhibitionId,
  authorId,
  authorName,
  likeCount,
  favoriteCount,
}: GalleryActionsProps) {
  return (
    <div className="flex items-center justify-center gap-4 flex-wrap">
      <LikeButton exhibitionId={exhibitionId} initialCount={likeCount} />
      <FavoriteButton exhibitionId={exhibitionId} initialCount={favoriteCount} />
      <FollowButton authorId={authorId} authorName={authorName} />
    </div>
  );
}
