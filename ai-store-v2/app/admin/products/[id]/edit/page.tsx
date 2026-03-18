import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ProductForm from '@/components/admin/product-form'
export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: product },{ data: categories },{ data: groups }] = await Promise.all([
    supabase.from('products').select('*').eq('id', id).single(),
    supabase.from('categories').select('*').eq('is_active',true).order('sort_order'),
    supabase.from('product_groups').select('*').eq('is_active',true).order('name'),
  ])
  if (!product) notFound()
  return <div><h1 className="text-2xl font-bold mb-6">编辑商品</h1><ProductForm product={product as any} categories={categories||[]} groups={groups||[]} /></div>
}
