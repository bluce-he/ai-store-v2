-- 解决装修页导航栏：新建导航项保存后列表不显示（RLS 阻止 INSERT 或 SELECT）
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

ALTER TABLE nav_categories ENABLE ROW LEVEL SECURITY;

-- 管理员可增删改查
DROP POLICY IF EXISTS "Allow admin to insert nav_categories" ON nav_categories;
CREATE POLICY "Allow admin to insert nav_categories" ON nav_categories
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Allow admin to select nav_categories" ON nav_categories;
CREATE POLICY "Allow admin to select nav_categories" ON nav_categories
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Allow admin to update nav_categories" ON nav_categories;
CREATE POLICY "Allow admin to update nav_categories" ON nav_categories
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Allow admin to delete nav_categories" ON nav_categories;
CREATE POLICY "Allow admin to delete nav_categories" ON nav_categories
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- 前台未登录用户可读已启用的导航项
DROP POLICY IF EXISTS "Allow anon read active nav_categories" ON nav_categories;
CREATE POLICY "Allow anon read active nav_categories" ON nav_categories
  FOR SELECT TO anon USING (is_active = true);
