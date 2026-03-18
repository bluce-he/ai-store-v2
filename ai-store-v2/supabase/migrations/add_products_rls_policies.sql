-- 为 products 表添加 RLS 策略，允许管理员（profiles.role = 'admin'）增删改查
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

-- 若希望「已登录且为 admin」才能操作商品，使用下面四条策略（需有 profiles 表且含 role 列）：

DROP POLICY IF EXISTS "Allow admin to insert products" ON products;
CREATE POLICY "Allow admin to insert products" ON products
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to select products" ON products;
CREATE POLICY "Allow admin to select products" ON products
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to update products" ON products;
CREATE POLICY "Allow admin to update products" ON products
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to delete products" ON products;
CREATE POLICY "Allow admin to delete products" ON products
  FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- 前台需要让未登录用户也能读取上架商品，加一条公开读策略（仅读 is_active = true 的可在前端用）：
DROP POLICY IF EXISTS "Allow public read active products" ON products;
CREATE POLICY "Allow public read active products" ON products
  FOR SELECT TO anon
  USING (is_active = true);
