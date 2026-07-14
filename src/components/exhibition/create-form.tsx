"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArtworkUploader, type ArtworkData } from "./artwork-uploader";
import { toast } from "sonner";
import { Sparkles, Loader2 } from "lucide-react";

export function CreateForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [idea, setIdea] = useState("");
  const [artworks, setArtworks] = useState<ArtworkData[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const hasArtworks = artworks.length > 0;

  const handleAiGenerate = async () => {
    if (!hasArtworks) {
      toast.error("请先上传作品");
      return;
    }

    setAiLoading(true);
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          artworkNames: artworks.map((a) => a.title),
        }),
      });

      if (!response.ok) {
        const { error } = await response.json();
        throw new Error(error || "生成失败");
      }

      const data = await response.json();

      // Auto-fill generated content
      setTitle(data.title);
      setDescription(data.description);

      // Update artwork descriptions
      if (data.artworkDescriptions) {
        setArtworks((prev) =>
          prev.map((a, i) => ({
            ...a,
            description: data.artworkDescriptions[i] || a.description,
          }))
        );
      }

      toast.success("AI 文案已生成，你可以手动修改");
    } catch (error) {
      console.error("AI generate error:", error);
      toast.error("AI 生成失败，请稍后重试");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("请输入展览标题");
      return;
    }
    if (!hasArtworks) {
      toast.error("请上传至少一件作品");
      return;
    }

    setSubmitting(true);
    const supabase = createClient();

    try {
      // 1. Upload images to Supabase Storage
      const uploadedArtworks = await Promise.all(
        artworks.map(async (artwork) => {
          if (artwork.uploadedUrl) return artwork;

          const fileExt = artwork.file.name.split(".").pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${fileExt}`;

          const { data: uploadData, error: uploadError } = await supabase.storage
            .from("artworks")
            .upload(fileName, artwork.file);

          if (uploadError) throw uploadError;

          const {
            data: { publicUrl },
          } = supabase.storage.from("artworks").getPublicUrl(uploadData.path);

          return { ...artwork, uploadedUrl: publicUrl };
        })
      );

      // 2. Create exhibition via API
      const response = await fetch("/api/exhibitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          template: "simple",
          artworks: uploadedArtworks.map((a) => ({
            title: a.title,
            description: a.description,
            image_url: a.uploadedUrl!,
          })),
        }),
      });

      if (!response.ok) {
        const { error } = await response.json();
        throw new Error(error || "创建失败");
      }

      const { id } = await response.json();

      toast.success("展览发布成功！");
      router.push(`/gallery/${id}`);
      router.refresh();
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(
        error instanceof Error ? error.message : "创建展览失败，请稍后重试"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">创建展览</h1>
        <p className="mt-1 text-sm text-zinc-500">
          上传你的作品，AI 帮你生成展览文案
        </p>
      </div>

      {/* Artwork uploader */}
      <ArtworkUploader artworks={artworks} onChange={setArtworks} />

      {/* AI Assistant */}
      <div className="rounded-lg border bg-zinc-50 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-zinc-500" />
          <span className="text-sm font-medium">AI 策展助手（可选）</span>
        </div>

        <Textarea
          placeholder="你想表达的主题或想法？（如「我去年在西藏旅行时拍的照片」）留空则由 AI 自由发挥"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          className="h-16 text-sm resize-none"
          rows={2}
        />

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleAiGenerate}
          disabled={aiLoading || !hasArtworks}
        >
          {aiLoading ? (
            <>
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
              AI 正在生成...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-3.5 w-3.5" />
              生成展览文案
            </>
          )}
        </Button>
      </div>

      {/* Exhibition info */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">展览标题 *</Label>
          <Input
            id="title"
            placeholder="给你的展览起个名字"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">展览介绍</Label>
          <Textarea
            id="description"
            placeholder="介绍一下你的展览..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="resize-none"
            rows={4}
          />
        </div>
      </div>

      {/* Submit */}
      <Button type="submit" className="w-full" size="lg" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            发布中...
          </>
        ) : (
          "发布展览"
        )}
      </Button>
    </form>
  );
}
