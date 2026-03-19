import { createClient } from '@/lib/supabase/server'
import GroupsClient from '@/components/admin/groups-client'
export default async function ProductGroupsPage() {
  const supabase = await createClient()
  const [{ data: groups },{ data: products }] = await Promise.all([
    supabase.from('product_groups').select('*, product_group_items(*, products(id,name,images,price))').order('name'),
    supabase.from('products').select('id,name,images,price').eq('is_active',true).order('name'),
  ])
  return <div><h1 className="text-2xl font-bold mb-6">商品分组管理</h1><GroupsClient groups={groups as any||[]} allProducts={(products as any)||[]} /></div>
}
