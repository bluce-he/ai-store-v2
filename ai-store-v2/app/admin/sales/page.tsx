import { createClient } from '@/lib/supabase/server'
import SalesClient from '@/components/admin/sales-client'

export default async function SalesPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('id,name,slug,sales')
    .order('name')

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">销量管理</h1>
      <SalesClient products={(data || []) as any} />
    </div>
  )
}

