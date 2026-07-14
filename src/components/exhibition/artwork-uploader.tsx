"use client";

import { useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, X, GripVertical } from "lucide-react";
import Image from "next/image";

export interface ArtworkData {
  id: string;
  file: File;
  title: string;
  description: string;
  previewUrl: string;
  uploadedUrl: string | null;
}

interface ArtworkUploaderProps {
  artworks: ArtworkData[];
  onChange: (artworks: ArtworkData[]) => void;
}

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

export function ArtworkUploader({ artworks, onChange }: ArtworkUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;
      const newArtworks: ArtworkData[] = Array.from(files).map((file) => ({
        id: generateId(),
        file,
        title: file.name.replace(/\.[^/.]+$/, ""),
        description: "",
        previewUrl: URL.createObjectURL(file),
        uploadedUrl: null,
      }));
      onChange([...artworks, ...newArtworks]);
    },
    [artworks, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const removeArtwork = (id: string) => {
    const artwork = artworks.find((a) => a.id === id);
    if (artwork?.previewUrl) URL.revokeObjectURL(artwork.previewUrl);
    onChange(artworks.filter((a) => a.id !== id));
  };

  const updateArtwork = (id: string, field: keyof ArtworkData, value: string) => {
    onChange(
      artworks.map((a) => (a.id === id ? { ...a, [field]: value } : a))
    );
  };

  return (
    <div className="space-y-4">
      <Label>展品图片</Label>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
        className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-zinc-200 p-8 transition-colors hover:border-zinc-400 cursor-pointer"
      >
        <Upload className="mb-2 h-8 w-8 text-zinc-400" />
        <p className="mb-1 text-sm text-zinc-500">拖拽图片到此处，或点击选择</p>
        <p className="text-xs text-zinc-400">支持 JPG、PNG、WebP 格式</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
        >
          选择图片
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => addFiles(e.target.files)}
        className="hidden"
      />

      {artworks.length > 0 && (
        <div className="space-y-3">
          {artworks.map((artwork, index) => (
            <div
              key={artwork.id}
              className="flex gap-4 rounded-lg border p-3 items-start"
            >
              <div className="flex items-center gap-1 text-zinc-400 mt-2">
                <GripVertical className="h-4 w-4" />
                <span className="text-xs w-5 text-center">{index + 1}</span>
              </div>

              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-zinc-100">
                <Image
                  src={artwork.previewUrl}
                  alt={artwork.title}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>

              <div className="flex-1 space-y-2">
                <Input
                  placeholder="作品标题"
                  value={artwork.title}
                  onChange={(e) =>
                    updateArtwork(artwork.id, "title", e.target.value)
                  }
                  className="h-8 text-sm"
                />
                <Textarea
                  placeholder="作品描述（可选）"
                  value={artwork.description}
                  onChange={(e) =>
                    updateArtwork(artwork.id, "description", e.target.value)
                  }
                  className="h-14 text-xs resize-none"
                  rows={2}
                />
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-zinc-400 hover:text-red-500 shrink-0"
                onClick={() => removeArtwork(artwork.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
