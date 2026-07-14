"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface ArtworkItem {
  id: string;
  title: string;
  description: string;
  image_url: string;
}

interface ArtworkGridProps {
  artworks: ArtworkItem[];
}

export function ArtworkGrid({ artworks }: ArtworkGridProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selected = selectedIndex !== null ? artworks[selectedIndex] : null;

  const goNext = useCallback(() => {
    setSelectedIndex((i) =>
      i !== null && i < artworks.length - 1 ? i + 1 : i
    );
  }, [artworks.length]);

  const goPrev = useCallback(() => {
    setSelectedIndex((i) => (i !== null && i > 0 ? i - 1 : i));
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIndex, goNext, goPrev]);

  return (
    <>
      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {artworks.map((artwork, index) => (
          <motion.div
            key={artwork.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => setSelectedIndex(index)}
            className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-zinc-100 cursor-pointer"
          >
            <Image
              src={artwork.image_url}
              alt={artwork.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <p className="text-sm text-white font-medium line-clamp-1">
                {artwork.title}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox */}
      <Dialog
        open={selectedIndex !== null}
        onOpenChange={(open) => !open && setSelectedIndex(null)}
      >
        <DialogContent className="max-w-5xl w-full p-0 bg-black/95 border-0">
          {selected && (
            <div className="relative">
              <DialogTitle className="sr-only">{selected.title}</DialogTitle>

              {/* Image */}
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={selected.image_url}
                  alt={selected.title}
                  fill
                  className="object-contain"
                  sizes="(max-width: 1280px) 100vw, 1280px"
                />
              </div>

              {/* Title & description */}
              <div className="p-6 text-white">
                <h2 className="text-xl font-semibold mb-2">
                  {selected.title}
                </h2>
                {selected.description && (
                  <p className="text-sm text-white/70 leading-relaxed">
                    {selected.description}
                  </p>
                )}
              </div>

              {/* Navigation */}
              {selectedIndex !== null && selectedIndex > 0 && (
                <button
                  onClick={goPrev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              {selectedIndex !== null && selectedIndex < artworks.length - 1 && (
                <button
                  onClick={goNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}

              {/* Counter */}
              <div className="absolute top-3 right-3 rounded-full bg-black/40 px-3 py-1 text-xs text-white">
                {selectedIndex! + 1} / {artworks.length}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
