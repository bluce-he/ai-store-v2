-- 为 promotions、coupons 表添加 RLS 策略，允许管理员（profiles.role = 'admin'）增删改查
-- 若保存活动/优惠券后列表仍为空，多为 RLS 阻止了 INSERT 或 SELECT，请在 Supabase 控制台 → SQL Editor 中执行此脚本

-- promotions
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow admin to insert promotions" ON promotions;
CREATE POLICY "Allow admin to insert promotions" ON promotions
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to select promotions" ON promotions;
CREATE POLICY "Allow admin to select promotions" ON promotions
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to update promotions" ON promotions;
CREATE POLICY "Allow admin to update promotions" ON promotions
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Allow admin to delete promotions" ON promotions;
CREATE POLICY "Allow admin to delete promotions" ON promotions
  FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- coupons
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
