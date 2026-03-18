-- 支付配置表：存储信用卡说明信息和 PayPal.me 链接
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

CREATE TABLE IF NOT EXISTS payment_settings (
  id text PRIMARY KEY DEFAULT 'default',
  card_label text,          -- 例如：Visa / Master / 信用卡
  card_description text,    -- 例如：开户行、收款人姓名、卡号尾号说明等
  paypal_me_link text,      -- 你的 paypal.me 链接，例如：https://paypal.me/yourname
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

INSERT INTO payment_settings (id, card_label)
VALUES ('default', 'Credit Card')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE payment_settings ENABLE ROW LEVEL SECURITY;

-- 前台只读
DROP POLICY IF EXISTS "Allow public read payment_settings" ON payment_settings;
CREATE POLICY "Allow public read payment_settings" ON payment_settings
  FOR SELECT TO anon USING (true);

-- 管理员可增删改查
DROP POLICY IF EXISTS "Allow admin all payment_settings" ON payment_settings;
CREATE POLICY "Allow admin all payment_settings" ON payment_settings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

