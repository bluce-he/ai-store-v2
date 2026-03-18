import { createClient } from '@/lib/supabase/server'
import ReviewsClient from '@/components/admin/reviews-client'
export default async function ReviewsPage() {
  const supabase = await createClient()
  const [{ data: reviews },{ data: products }] = await Promise.all([
    supabase.from('reviews').select('*, products(name,images)').order('created_at',{ascending:false}),
    supabase.from('products').select('id,name').eq('is_active',true).order('name'),
  ])
  return <div><h1 className="text-2xl font-bold mb-6">评价管理</h1><ReviewsClient reviews={reviews as any||[]} products={products||[]} /></div>
}
