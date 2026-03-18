-- 为商品表增加销量字段，供前台展示 & 后台管理
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS sales integer DEFAULT 0;

