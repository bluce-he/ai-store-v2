import { createClient } from '@/lib/supabase/server'
import ProductForm from '@/components/admin/product-form'
export default async function NewProductPage() {
  const supabase = await createClient()
  const [{ data: categories },{ data: groups }] = await Promise.all([
    supabase.from('categories').select('*').eq('is_active',true).order('sort_order'),
    supabase.from('product_groups').select('*').eq('is_active',true).order('name'),
  ])
  return <div><h1 className="text-2xl font-bold mb-6">新建商品</h1><ProductForm categories={categories||[]} groups={groups||[]} /></div>
}
