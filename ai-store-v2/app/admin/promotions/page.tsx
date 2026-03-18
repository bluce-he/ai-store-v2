import { createClient } from '@/lib/supabase/server'
import PromotionsClient from '@/components/admin/promotions-client'
export default async function PromotionsPage() {
  const supabase = await createClient()
  const [{ data: promotions },{ data: coupons }] = await Promise.all([
    supabase.from('promotions').select('*').order('created_at',{ascending:false}),
    supabase.from('coupons').select('*').order('created_at',{ascending:false}),
  ])
  return <div><h1 className="text-2xl font-bold mb-6">活动促销</h1><PromotionsClient promotions={promotions||[]} coupons={coupons||[]} /></div>
}
