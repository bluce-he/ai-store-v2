-- 为 promotions 表添加 start_time、end_time 列或为其设置默认值，避免 not-null 约束报错
-- 在 Supabase 控制台 → SQL Editor 中执行此脚本

ALTER TABLE promotions
  ADD COLUMN IF NOT EXISTS start_time timestamptz DEFAULT now();

ALTER TABLE promotions
  ADD COLUMN IF NOT EXISTS end_time timestamptz DEFAULT now();

-- 若列已存在但无默认值，为其设置默认值
ALTER TABLE promotions
  ALTER COLUMN start_time SET DEFAULT now();

ALTER TABLE promotions
  ALTER COLUMN end_time SET DEFAULT now();
