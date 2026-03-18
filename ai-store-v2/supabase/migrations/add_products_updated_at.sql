-- 为 products 表添加 updated_at 列（若不存在）
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

COMMENT ON COLUMN products.updated_at IS '最后更新时间';
