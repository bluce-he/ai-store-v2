import { createClient } from '@/lib/supabase/server'
import ProductGrid from '@/components/store/product-grid'
import ProductFilters from '@/components/store/product-filters'
import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'All Products' }
export const revalidate = 60
export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams
  const supabase = await createClient()
  let query = supabase.from('products').select('*, categories(*)').eq('is_active', true)
  if (params.search) query = query.ilike('name', `%${params.search}%`)
  if (params.group) {
    const { data: gItems } = await supabase.from('product_group_items').select('product_id').eq('group_id', params.group)
    const ids = gItems?.map((g: any) => g.product_id) || []
    if (ids.length) query = query.in('id', ids); else query = query.eq('id', 'no-results')
  }
  if (params.category) {
    const { data: cat } = await supabase.from('categories').select('id').eq('slug', params.category).single()
    if (cat) query = query.eq('category_id', (cat as any).id)
  }
  if (params.sale === 'true') query = query.not('original_price', 'is', null)
  if (params.new === 'true') query = query.order('created_at', { ascending: false })
  else query = query.order('sort_order').order('created_at', { ascending: false })
  const { data: products } = await query
  const { data: categories } = await supabase.from('categories').select('*').eq('is_active', true).is('parent_id', null).order('sort_order')
  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-display text-4xl mb-2">{params.search ? `Results for "${params.search}"` : 'All Products'}</h1>
        <p className="text-gray-400">{products?.length || 0} products</p>
      </div>
      <div className="flex gap-8">
        <ProductFilters categories={categories || []} />
        <div className="flex-1"><ProductGrid products={products as any || []} /></div>
      </div>
    </div>
  )
}
