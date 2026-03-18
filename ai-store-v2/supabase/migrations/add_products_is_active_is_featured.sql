-- 为 products 表添加可能缺失的列（若不存在）
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS sku text;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS stock integer NOT NULL DEFAULT 0;

COMMENT ON COLUMN products.is_active IS '是否上架显示';
COMMENT ON COLUMN products.is_featured IS '是否设为精选';
COMMENT ON COLUMN products.sku IS '商品编号/SKU';
COMMENT ON COLUMN products.sort_order IS '排列顺序';
COMMENT ON COLUMN products.stock IS '库存数量';
