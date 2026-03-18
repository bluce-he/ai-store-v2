-- 解决优惠券保存报错：new row violates row-level security policy for table "coupons"
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本
-- 若执行后仍报错，请确认 profiles 表中当前登录用户的 role 为 'admin'（与商品管理一致）

-- 为 coupons 表添加策略：已登录且 profiles.role = 'admin' 的用户可增删改查
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow admin to insert coupons" ON coupons;
CREATE POLICY "Allow admin to insert coupons" ON coupons
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to select coupons" ON coupons;
CREATE POLICY "Allow admin to select coupons" ON coupons
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to update coupons" ON coupons;
CREATE POLICY "Allow admin to update coupons" ON coupons
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to delete coupons" ON coupons;
CREATE POLICY "Allow admin to delete coupons" ON coupons
  FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );
