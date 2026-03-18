-- 为 promotions、coupons 表补全应用所需列（若不存在）
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

-- promotions
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS discount_type text;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS discount_value numeric DEFAULT 0;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS min_purchase numeric DEFAULT 0;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS max_uses integer;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS used_count integer DEFAULT 0;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS product_ids text[] DEFAULT '{}';
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS category_ids text[] DEFAULT '{}';
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS start_date date;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS end_date date;

-- coupons
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS discount_type text;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS discount_value numeric DEFAULT 0;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS min_purchase numeric DEFAULT 0;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS max_uses integer;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS used_count integer DEFAULT 0;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS start_date date;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS end_date date;

COMMENT ON COLUMN promotions.description IS '活动描述';
COMMENT ON COLUMN promotions.discount_type IS 'percentage | fixed';
COMMENT ON COLUMN coupons.description IS '优惠券描述';
COMMENT ON COLUMN coupons.discount_type IS 'percentage | fixed';
