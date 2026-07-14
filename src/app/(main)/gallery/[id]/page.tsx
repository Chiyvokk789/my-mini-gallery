import Link from "next/link";
import { notFound } from "next/navigation";
import { getExhibition } from "@/lib/supabase/queries";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Eye, Heart, Bookmark, MessageCircle } from "lucide-react";
import { ArtworkGrid } from "@/components/exhibition/artwork-grid";
import { GalleryActions } from "@/components/exhibition/gallery-actions";
import { CommentSection } from "@/components/social/comment-section";
import { OwnerActions } from "@/components/exhibition/owner-actions";
import { ShareButton } from "@/components/social/share-button";

interface ExhibitionPageProps {
  params: Promise<{ id: string }>;
}

export default async function ExhibitionPage({ params }: ExhibitionPageProps) {
  const { id } = await params;
  const exhibition = await getExhibition(id);

  if (!exhibition) notFound();

  const author = exhibition.profiles;
  const artworks = (exhibition.artworks as Array<{
    id: string;
    title: string;
    description: string;
    image_url: string;
    sort_order: number;
  }>) || [];
  const sortedArtworks = [...artworks].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Back button */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        返回发现
      </Link>

      {/* Exhibition header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-3">{exhibition.title}</h1>

        {exhibition.description && (
          <p className="text-zinc-500 mb-6 max-w-2xl leading-relaxed">
            {exhibition.description}
          </p>
        )}

        {/* Author + stats row */}
        <div className="flex items-center gap-6 flex-wrap">
          <Link
            href={`/user/${author.id}`}
            className="flex items-center gap-2 hover:opacity-80"
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={author.avatar_url || undefined} />
              <AvatarFallback className="text-xs">
                {(author.username || "U").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{author.username}</span>
          </Link>

          <div className="flex items-center gap-4 text-sm text-zinc-500">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {exhibition.view_count}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-3.5 w-3.5" />
              {exhibition.like_count}
            </span>
            <span className="flex items-center gap-1">
              <Bookmark className="h-3.5 w-3.5" />
              {exhibition.favorite_count}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {exhibition.comment_count}
            </span>
          </div>

          <span className="text-sm text-zinc-400">
            {formatDistanceToNow(new Date(exhibition.created_at), {
              addSuffix: true,
              locale: zhCN,
            })}
          </span>

          <div className="ml-auto flex items-center gap-2">
            <ShareButton exhibitionId={exhibition.id} />
            <OwnerActions exhibitionId={exhibition.id} authorId={author.id} />
          </div>
        </div>
      </div>

      <Separator className="mb-8" />

      {/* Artwork grid */}
      {sortedArtworks.length > 0 ? (
        <ArtworkGrid artworks={sortedArtworks} />
      ) : (
        <p className="text-center text-zinc-400 py-16">此展览还没有展品</p>
      )}

      <Separator className="my-8" />

      {/* Social actions */}
      <GalleryActions
        exhibitionId={exhibition.id}
        authorId={author.id}
        authorName={author.username || "用户"}
        likeCount={exhibition.like_count}
        favoriteCount={exhibition.favorite_count}
      />

      <Separator className="my-8" />

      {/* Comments */}
      <CommentSection exhibitionId={exhibition.id} />
    </div>
  );
}
