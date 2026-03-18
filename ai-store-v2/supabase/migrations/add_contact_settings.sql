-- 联系方式配置表：用于前台商品页显示 WhatsApp / Email 按钮
-- 在 Supabase SQL Editor 中执行本脚本

CREATE TABLE IF NOT EXISTS contact_settings (
  id text PRIMARY KEY DEFAULT 'default',
  whatsapp_number text,
  email text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

INSERT INTO contact_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE contact_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read contact_settings" ON contact_settings;
CREATE POLICY "Public read contact_settings" ON contact_settings
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin all contact_settings" ON contact_settings;
CREATE POLICY "Admin all contact_settings" ON contact_settings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

