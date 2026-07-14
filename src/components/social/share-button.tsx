"use client";

import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";
import { toast } from "sonner";

interface ShareButtonProps {
  exhibitionId: string;
}

export function ShareButton({ exhibitionId }: ShareButtonProps) {
  const handleShare = async () => {
    const url = `${window.location.origin}/gallery/${exhibitionId}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "My Mini Gallery 展览", url });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("链接已复制到剪贴板");
    }
  };

  return (
    <Button variant="outline" size="sm" className="gap-1.5" onClick={handleShare}>
      <Share2 className="h-3.5 w-3.5" />
      分享
    </Button>
  );
}
