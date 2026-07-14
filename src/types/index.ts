// Database types matching Supabase schema

export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface Exhibition {
  id: string;
  user_id: string;
  title: string;
  description: string;
  cover_url: string | null;
  template: "simple" | "ring" | "l-shaped" | "maze";
  status: "draft" | "published";
  like_count: number;
  favorite_count: number;
  comment_count: number;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface Artwork {
  id: string;
  exhibition_id: string;
  title: string;
  description: string | null;
  image_url: string;
  sort_order: number;
  created_at: string;
}

export interface ExhibitionWithArtworks extends Exhibition {
  artworks: Artwork[];
  profiles: Profile;
}

export interface Like {
  id: string;
  user_id: string;
  exhibition_id: string;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  exhibition_id: string;
  created_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  exhibition_id: string;
  content: string;
  created_at: string;
  profiles?: Profile;
}

// Gallery Renderer types (for future 3D support)
export type GalleryDimension = "2d" | "3d";

export interface GalleryRendererConfig {
  template: string;
  artworks: Artwork[];
  dimension: GalleryDimension;
}

export interface GalleryRendererProps {
  config: GalleryRendererConfig;
  onArtworkClick?: (artwork: Artwork) => void;
}
