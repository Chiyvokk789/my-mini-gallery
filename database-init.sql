-- =====================================================
-- My Mini Gallery - 数据库初始化 SQL
-- 使用方法：复制全部内容 → Supabase SQL Editor → Run
-- =====================================================

-- ============================================
-- 1. 创建 profiles 表（用户资料）
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- ============================================
-- 2. 创建 exhibitions 表（展览）
-- ============================================
CREATE TABLE IF NOT EXISTS public.exhibitions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '' NOT NULL,
  cover_url TEXT,
  template TEXT DEFAULT 'simple' NOT NULL,
  status TEXT DEFAULT 'draft' NOT NULL,
  like_count INTEGER DEFAULT 0 NOT NULL,
  favorite_count INTEGER DEFAULT 0 NOT NULL,
  comment_count INTEGER DEFAULT 0 NOT NULL,
  view_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- ============================================
-- 3. 创建 artworks 表（展品）
-- ============================================
CREATE TABLE IF NOT EXISTS public.artworks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  exhibition_id UUID REFERENCES public.exhibitions(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- ============================================
-- 4. 创建社交互动表
-- ============================================

-- 点赞
CREATE TABLE IF NOT EXISTS public.likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  exhibition_id UUID REFERENCES public.exhibitions(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(user_id, exhibition_id)
);

-- 收藏
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  exhibition_id UUID REFERENCES public.exhibitions(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(user_id, exhibition_id)
);

-- 关注
CREATE TABLE IF NOT EXISTS public.follows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(follower_id, following_id)
);

-- 评论
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  exhibition_id UUID REFERENCES public.exhibitions(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- ============================================
-- 5. 自动创建 profiles（用户注册时触发）
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 6. RLS 安全策略（谁可以看/改什么）
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- profiles：所有人可读，本人可改
DROP POLICY IF EXISTS "任何人都可以查看资料" ON public.profiles;
CREATE POLICY "任何人都可以查看资料" ON public.profiles
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "用户可以修改自己的资料" ON public.profiles;
CREATE POLICY "用户可以修改自己的资料" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- exhibitions：所有人可读，本人可增删改
DROP POLICY IF EXISTS "任何人都可以查看展览" ON public.exhibitions;
CREATE POLICY "任何人都可以查看展览" ON public.exhibitions
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "登录用户可以创建展览" ON public.exhibitions;
CREATE POLICY "登录用户可以创建展览" ON public.exhibitions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "用户可以修改自己的展览" ON public.exhibitions;
CREATE POLICY "用户可以修改自己的展览" ON public.exhibitions
  FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "用户可以删除自己的展览" ON public.exhibitions;
CREATE POLICY "用户可以删除自己的展览" ON public.exhibitions
  FOR DELETE USING (auth.uid() = user_id);

-- artworks：所有人可读，展览作者可增删改
DROP POLICY IF EXISTS "任何人都可以查看展品" ON public.artworks;
CREATE POLICY "任何人都可以查看展品" ON public.artworks
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "展览作者可以添加展品" ON public.artworks;
CREATE POLICY "展览作者可以添加展品" ON public.artworks
  FOR INSERT WITH CHECK (
    auth.uid() = (SELECT user_id FROM public.exhibitions WHERE id = exhibition_id)
  );
DROP POLICY IF EXISTS "展览作者可以修改展品" ON public.artworks;
CREATE POLICY "展览作者可以修改展品" ON public.artworks
  FOR UPDATE USING (
    auth.uid() = (SELECT user_id FROM public.exhibitions WHERE id = exhibition_id)
  );
DROP POLICY IF EXISTS "展览作者可以删除展品" ON public.artworks;
CREATE POLICY "展览作者可以删除展品" ON public.artworks
  FOR DELETE USING (
    auth.uid() = (SELECT user_id FROM public.exhibitions WHERE id = exhibition_id)
  );

-- likes：所有人可读，登录用户可增删自己的点赞
DROP POLICY IF EXISTS "任何人都可以查看点赞" ON public.likes;
CREATE POLICY "任何人都可以查看点赞" ON public.likes
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "登录用户可以点赞" ON public.likes;
CREATE POLICY "登录用户可以点赞" ON public.likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "用户可以取消点赞" ON public.likes;
CREATE POLICY "用户可以取消点赞" ON public.likes
  FOR DELETE USING (auth.uid() = user_id);

-- favorites：同 likes
DROP POLICY IF EXISTS "任何人都可以查看收藏" ON public.favorites;
CREATE POLICY "任何人都可以查看收藏" ON public.favorites
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "登录用户可以收藏" ON public.favorites;
CREATE POLICY "登录用户可以收藏" ON public.favorites
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "用户可以取消收藏" ON public.favorites;
CREATE POLICY "用户可以取消收藏" ON public.favorites
  FOR DELETE USING (auth.uid() = user_id);

-- follows：所有人可读，登录用户可增删自己的关注
DROP POLICY IF EXISTS "任何人都可以查看关注" ON public.follows;
CREATE POLICY "任何人都可以查看关注" ON public.follows
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "登录用户可以关注" ON public.follows;
CREATE POLICY "登录用户可以关注" ON public.follows
  FOR INSERT WITH CHECK (auth.uid() = follower_id);
DROP POLICY IF EXISTS "用户可以取消关注" ON public.follows;
CREATE POLICY "用户可以取消关注" ON public.follows
  FOR DELETE USING (auth.uid() = follower_id);

-- comments：所有人可读，登录用户可发评论
DROP POLICY IF EXISTS "任何人都可以查看评论" ON public.comments;
CREATE POLICY "任何人都可以查看评论" ON public.comments
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "登录用户可以发表评论" ON public.comments;
CREATE POLICY "登录用户可以发表评论" ON public.comments
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "用户可以删除自己的评论" ON public.comments;
CREATE POLICY "用户可以删除自己的评论" ON public.comments
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- 7. 创建图片存储空间
-- ============================================
-- 注意：storage 需要在 Supabase 后台手动建 Bucket
-- 名称：artworks
-- 访问权限：公开

-- ============================================
-- 8. 展览点赞数自动更新触发函数
-- ============================================
CREATE OR REPLACE FUNCTION public.update_like_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.exhibitions SET like_count = like_count + 1 WHERE id = NEW.exhibition_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.exhibitions SET like_count = like_count - 1 WHERE id = OLD.exhibition_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_like_changed ON public.likes;
CREATE TRIGGER on_like_changed
  AFTER INSERT OR DELETE ON public.likes
  FOR EACH ROW EXECUTE FUNCTION public.update_like_count();

-- 展览收藏数自动更新触发函数
CREATE OR REPLACE FUNCTION public.update_favorite_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.exhibitions SET favorite_count = favorite_count + 1 WHERE id = NEW.exhibition_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.exhibitions SET favorite_count = favorite_count - 1 WHERE id = OLD.exhibition_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_favorite_changed ON public.favorites;
CREATE TRIGGER on_favorite_changed
  AFTER INSERT OR DELETE ON public.favorites
  FOR EACH ROW EXECUTE FUNCTION public.update_favorite_count();

-- 展览评论数自动更新触发函数
CREATE OR REPLACE FUNCTION public.update_comment_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.exhibitions SET comment_count = comment_count + 1 WHERE id = NEW.exhibition_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.exhibitions SET comment_count = comment_count - 1 WHERE id = OLD.exhibition_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_comment_changed ON public.comments;
CREATE TRIGGER on_comment_changed
  AFTER INSERT OR DELETE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.update_comment_count();
