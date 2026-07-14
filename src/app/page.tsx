import { LayoutGrid, Palette, Users, Sparkles } from "lucide-react";
import { HeroActions } from "@/components/layout/hero-actions";
import { ExhibitionFeed } from "@/components/exhibition/exhibition-feed";

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero */}
      <section className="w-full px-4 py-20 text-center max-w-3xl mx-auto">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm text-zinc-600">
          <Sparkles className="h-3.5 w-3.5" />
          人人皆可策展
        </div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
          你的艺术，你的展览
        </h1>
        <p className="mb-8 text-lg text-zinc-500 leading-relaxed">
          My Mini Gallery 是一个面向所有人的虚拟策展平台。
          <br className="hidden sm:block" />
          拖拽上传你的作品，AI 帮你写文案，一键创建专属虚拟展览，
          <br className="hidden sm:block" />
          让世界以你想要的方式观看。
        </p>
        <HeroActions />
      </section>

      {/* Features */}
      <section className="w-full max-w-5xl px-4 py-16 grid gap-8 sm:grid-cols-3">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100">
            <Palette className="h-6 w-6 text-zinc-700" />
          </div>
          <h3 className="mb-2 font-semibold text-lg">自定义观看方式</h3>
          <p className="text-sm text-zinc-500">
            不只是分享图片——设计空间的灯光、动线、氛围，让观众以你设计的方式浏览。
          </p>
        </div>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100">
            <Sparkles className="h-6 w-6 text-zinc-700" />
          </div>
          <h3 className="mb-2 font-semibold text-lg">AI 策展助手</h3>
          <p className="text-sm text-zinc-500">
            AI 帮你生成展览标题、作品介绍和布展建议。你可以选择用 AI 的程度，永远掌握最终控制权。
          </p>
        </div>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100">
            <Users className="h-6 w-6 text-zinc-700" />
          </div>
          <h3 className="mb-2 font-semibold text-lg">社区发现</h3>
          <p className="text-sm text-zinc-500">
            浏览他人的展览，点赞、收藏、关注创作者。好的作品通过社区投票自然浮出水面。
          </p>
        </div>
      </section>

      {/* Exhibition feed */}
      <section className="w-full max-w-6xl px-4 py-12">
        <ExhibitionFeed />
      </section>

      {/* Footer */}
      <footer className="w-full border-t py-8 text-center text-sm text-zinc-400">
        <div className="flex items-center justify-center gap-1.5">
          <LayoutGrid className="h-4 w-4" />
          My Mini Gallery
        </div>
      </footer>
    </div>
  );
}
