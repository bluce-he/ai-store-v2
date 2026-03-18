import { createClient } from '@/lib/supabase/server'
import AnalyticsClient from '@/components/admin/analytics-client'
export default async function AnalyticsPage() {
  const supabase = await createClient()
  const now = new Date()
  const dayAgo = new Date(now.getTime()-86400000).toISOString()
  const weekAgo = new Date(now.getTime()-7*86400000).toISOString()
  const monthAgo = new Date(now.getTime()-30*86400000).toISOString()
  const [{ data: dayViews },{ data: weekViews },{ data: monthViews },{ data: dayOrders },{ data: weekOrders },{ data: monthOrders },{ data: productViews },{ data: regionData }] = await Promise.all([
    supabase.from('page_views').select('id').gte('created_at',dayAgo),
    supabase.from('page_views').select('id').gte('created_at',weekAgo),
    supabase.from('page_views').select('id').gte('created_at',monthAgo),
    supabase.from('orders').select('total').gte('created_at',dayAgo).eq('payment_status','paid'),
    supabase.from('orders').select('total').gte('created_at',weekAgo).eq('payment_status','paid'),
    supabase.from('orders').select('total').gte('created_at',monthAgo).eq('payment_status','paid'),
    supabase.from('page_views').select('product_id, products(name)').not('product_id','is',null).gte('created_at',monthAgo),
    supabase.from('page_views').select('country,city').gte('created_at',monthAgo).not('country','is',null),
  ])
  const productViewCounts: Record<string,{name:string;count:number}> = {}
  productViews?.forEach((v:any) => { if(!v.product_id) return; const name=v.products?.name||v.product_id; if(!productViewCounts[v.product_id]) productViewCounts[v.product_id]={name,count:0}; productViewCounts[v.product_id].count++ })
  const topProducts = Object.values(productViewCounts).sort((a,b) => b.count-a.count).slice(0,10)
  const regionCounts: Record<string,number> = {}
  regionData?.forEach((v:any) => { const key=`${v.country||'未知'}${v.city?` · ${v.city}`:''}` ; regionCounts[key]=(regionCounts[key]||0)+1 })
  const topRegions = Object.entries(regionCounts).sort((a,b) => b[1]-a[1]).slice(0,10)
  const stats = {
    day:{visitors:dayViews?.length||0,orders:dayOrders?.length||0,revenue:dayOrders?.reduce((s,o)=>s+o.total,0)||0},
    week:{visitors:weekViews?.length||0,orders:weekOrders?.length||0,revenue:weekOrders?.reduce((s,o)=>s+o.total,0)||0},
    month:{visitors:monthViews?.length||0,orders:monthOrders?.length||0,revenue:monthOrders?.reduce((s,o)=>s+o.total,0)||0},
  }
  return <div><h1 className="text-2xl font-bold mb-6">数据分析</h1><AnalyticsClient stats={stats} topProducts={topProducts} topRegions={topRegions} /></div>
}
