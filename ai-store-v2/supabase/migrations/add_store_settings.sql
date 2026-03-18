-- 店铺信息表：单行配置，用于前台展示店铺名称与 Logo
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

CREATE TABLE IF NOT EXISTS store_settings (
  id text PRIMARY KEY DEFAULT 'default',
  store_name text,
  logo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 插入默认行，便于后台直接 update
INSERT INTO store_settings (id, store_name) VALUES ('default', 'LUXE')
ON CONFLICT (id) DO NOTHING;

-- 允许匿名读（前台展示）、管理员写（装修页编辑）
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read store_settings" ON store_settings;
CREATE POLICY "Allow public read store_settings" ON store_settings
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow admin to update store_settings" ON store_settings;
CREATE POLICY "Allow admin to update store_settings" ON store_settings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

COMMENT ON TABLE store_settings IS '店铺名称、Logo 等单行配置';
