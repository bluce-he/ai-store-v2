-- 允许前台匿名用户创建订单 / 订单项，并允许管理员查看
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- 匿名用户（前台）可以创建订单和订单项
DROP POLICY IF EXISTS "Allow anon insert orders" ON orders;
CREATE POLICY "Allow anon insert orders" ON orders
  FOR INSERT TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon insert order_items" ON order_items;
CREATE POLICY "Allow anon insert order_items" ON order_items
  FOR INSERT TO anon
  WITH CHECK (true);

-- 匿名用户可以按订单号查看订单（例如在确认页用到）
DROP POLICY IF EXISTS "Allow anon select orders" ON orders;
CREATE POLICY "Allow anon select orders" ON orders
  FOR SELECT TO anon
  USING (true);

-- 管理员可查看全部订单（若你已有更细的策略，可以调整）
DROP POLICY IF EXISTS "Allow admin all orders" ON orders;
CREATE POLICY "Allow admin all orders" ON orders
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Allow admin all order_items" ON order_items;
CREATE POLICY "Allow admin all order_items" ON order_items
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

