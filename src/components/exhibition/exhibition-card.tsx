import Link from "next/link";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, Heart } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import type { ExhibitionWithArtworks } from "@/types";

interface ExhibitionCardProps {
  exhibition: ExhibitionWithArtworks;
}

export function ExhibitionCard({ exhibition }: ExhibitionCardProps) {
  const author = exhibition.profiles;
  const coverUrl =
    exhibition.cover_url ||
    // Use first artwork as cover
    (exhibition.artworks && (exhibition.artworks as Array<{ image_url: string }>).length > 0
      ? (exhibition.artworks as Array<{ image_url: string }>)[0].image_url
      : null);

  return (
    <Link href={`/gallery/${exhibition.id}`}>
      <Card className="group overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
          {coverUrl ? (
            <Image
              src={coverUrl}
              alt={exhibition.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-zinc-300 text-sm">
              暂无封面
            </div>
          )}
          {/* View count overlay */}
          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-xs text-white">
            <Eye className="h-3 w-3" />
            {exhibition.view_count}
          </div>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-base line-clamp-1 mb-1">
            {exhibition.title}
          </h3>
          {exhibition.description && (
            <p className="text-xs text-zinc-500 line-clamp-2 mb-3 leading-relaxed">
              {exhibition.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="h-5 w-5">
                <AvatarImage src={author.avatar_url || undefined} />
                <AvatarFallback className="text-[10px]">
                  {(author.username || "U").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-zinc-600 line-clamp-1">
                {author.username}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-zinc-400">
              <span className="flex items-center gap-1">
                <Heart className="h-3 w-3" />
                {exhibition.like_count}
              </span>
              <span>
                {formatDistanceToNow(new Date(exhibition.created_at), {
                  addSuffix: true,
                  locale: zhCN,
                })}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
