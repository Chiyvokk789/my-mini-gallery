-- =====================================================
-- My Mini Gallery - Storage Bucket RLS Policies (MVP 简化版)
-- 使用方法：复制全部内容 → Supabase SQL Editor → Run
-- =====================================================

-- 1. 任何人可以查看 artworks bucket 里的图片
CREATE POLICY "任何人都可以查看展品图片" ON storage.objects
  FOR SELECT USING (bucket_id = 'artworks');

-- 2. 登录用户可以上传到 artworks bucket
CREATE POLICY "登录用户可以上传展品图片" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'artworks'
    AND auth.uid() IS NOT NULL
  );

-- 3. 登录用户可以删除 artworks bucket 里的文件
--    (MVP 暂不严格按用户隔离，后续迭代再加细)
CREATE POLICY "登录用户可以删除展品图片" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'artworks'
    AND auth.uid() IS NOT NULL
  );
