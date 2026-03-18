import { createClient } from '@/lib/supabase/server'
import ShippingClient from '@/components/admin/shipping-client'

export default async function ShippingPage() {
  const supabase = await createClient()
  const { data: orders } = await supabase
    .from('orders')
    .select(
      'id,order_number,customer_name,customer_email,shipping_carrier,tracking_number,shipping_status,shipped_at,status,total',
    )
    .in('status', ['shipped', 'delivered', 'processing', 'confirmed'])
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">发货管理</h1>
      <ShippingClient orders={(orders as any) || []} />
    </div>
  )
}

