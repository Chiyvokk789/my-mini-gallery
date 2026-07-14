import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { FollowButton } from "@/components/social/follow-button";
import { UserTabs } from "@/components/layout/user-tabs";
import { Heart, Bookmark, Users } from "lucide-react";
import type { ExhibitionWithArtworks, Profile } from "@/types";

interface UserPageProps {
  params: Promise<{ id: string }>;
}

export default async function UserPage({ params }: UserPageProps) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  // Profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (profileError || !profile) notFound();
  const typedProfile = profile as Profile;

  // Exhibitions
  const { data: exhibitions } = await supabase
    .from("exhibitions")
    .select("*, artworks(*), profiles!user_id(*)")
    .eq("user_id", id)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  // Favorited exhibitions by this user
  const { data: favIds } = await supabase
    .from("favorites")
    .select("exhibition_id")
    .eq("user_id", id);

  let favoritedExhibitions: ExhibitionWithArtworks[] = [];
  if (favIds && favIds.length > 0) {
    const exhibitionIds = favIds.map((f) => f.exhibition_id);
    const { data: favExhibitions } = await supabase
      .from("exhibitions")
      .select("*, artworks(*), profiles!user_id(*)")
      .in("id", exhibitionIds)
      .eq("status", "published");
    if (favExhibitions) favoritedExhibitions = favExhibitions as ExhibitionWithArtworks[];
  }

  // Users this user follows
  const { data: followIds } = await supabase
    .from("follows")
    .select("following_id")
    .eq("follower_id", id);

  let following: Array<{ id: string; username: string; avatar_url: string | null }> = [];
  if (followIds && followIds.length > 0) {
    const userIds = followIds.map((f) => f.following_id);
    const { data: followProfiles } = await supabase
      .from("profiles")
      .select("id, username, avatar_url")
      .in("id", userIds);
    if (followProfiles) following = followProfiles;
  }

  // Aggregate stats
  const { data: likesData } = await supabase
    .from("exhibitions")
    .select("like_count")
    .eq("user_id", id);

  const { data: favsData } = await supabase
    .from("exhibitions")
    .select("favorite_count")
    .eq("user_id", id);

  const { count: followersCount } = await supabase
    .from("follows")
    .select("*", { count: "exact", head: true })
    .eq("following_id", id);

  const totalLikes = likesData?.reduce((sum, row) => sum + (row.like_count || 0), 0) || 0;
  const totalFavorites = favsData?.reduce((sum, row) => sum + (row.favorite_count || 0), 0) || 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Profile header */}
      <div className="flex flex-col items-center mb-8">
        <Avatar className="h-20 w-20 mb-4">
          <AvatarImage src={typedProfile.avatar_url || undefined} />
          <AvatarFallback className="text-2xl">
            {(typedProfile.username || "U").charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <h1 className="text-2xl font-bold mb-1">{typedProfile.username}</h1>
        {typedProfile.bio && (
          <p className="text-sm text-zinc-500 mb-3">{typedProfile.bio}</p>
        )}
        <FollowButton
          authorId={typedProfile.id}
          authorName={typedProfile.username || "用户"}
        />

        {/* Stats */}
        <div className="flex items-center gap-8 mt-4">
          <div className="text-center">
            <div className="text-lg font-bold">{totalLikes}</div>
            <div className="flex items-center gap-1 text-xs text-zinc-500">
              <Heart className="h-3 w-3" />
              获赞
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{totalFavorites}</div>
            <div className="flex items-center gap-1 text-xs text-zinc-500">
              <Bookmark className="h-3 w-3" />
              被收藏
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{followersCount || 0}</div>
            <div className="flex items-center gap-1 text-xs text-zinc-500">
              <Users className="h-3 w-3" />
              粉丝
            </div>
          </div>
        </div>
      </div>

      <Separator className="mb-8" />

      {/* Tabs: 展览 / 收藏 / 关注 */}
      <UserTabs
        exhibitions={(exhibitions as ExhibitionWithArtworks[]) || []}
        favoritedExhibitions={favoritedExhibitions}
        following={following}
      />
    </div>
  );
}
