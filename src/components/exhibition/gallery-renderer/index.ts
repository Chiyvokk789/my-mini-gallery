// GalleryRenderer — 抽象接口，为 2D/3D 渲染器预留扩展空间
//
// MVP 阶段：仅实现 Gallery2DRenderer
// 后续阶段：实现 Gallery3DRenderer（基于 Three.js / React Three Fiber）
//
// 使用方式：
//   import { renderGallery } from "@/components/exhibition/gallery-renderer";
//   renderGallery(config) → 自动选择对应渲染器

import type { GalleryRendererConfig, GalleryDimension } from "@/types";

export interface IGalleryRenderer {
  readonly dimension: GalleryDimension;
  readonly displayName: string;
  render(config: GalleryRendererConfig): React.ReactNode;
}

// 渲染器注册表
const renderers: Map<GalleryDimension, IGalleryRenderer> = new Map();

export function registerRenderer(renderer: IGalleryRenderer) {
  renderers.set(renderer.dimension, renderer);
}

export function getRenderer(dimension: GalleryDimension): IGalleryRenderer | undefined {
  return renderers.get(dimension);
}
