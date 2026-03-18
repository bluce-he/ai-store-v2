-- 修复 promotions 表的 type 检查约束
-- 在 Supabase 控制台 → SQL Editor 中执行下面整段脚本（含步骤 1 和 2）

-- 步骤 1（可选）：先查看当前约束允许的值，便于排查
-- SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid = 'public.promotions'::regclass AND conname LIKE '%type%';

-- 步骤 2：删除原约束并新建，允许 type = 'percentage' 或 'fixed'
ALTER TABLE public.promotions
  DROP CONSTRAINT IF EXISTS promotions_type_check;

ALTER TABLE public.promotions
  ADD CONSTRAINT promotions_type_check
  CHECK (type IN ('percentage', 'fixed'));
