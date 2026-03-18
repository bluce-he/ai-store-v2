import { createClient } from '@/lib/supabase/server'
import OrdersClient from '@/components/admin/orders-client'

export default async function AdminOrdersPage() {
  const supabase = await createClient()

  // 单独查询订单与订单明细，避免依赖外键关系名
  const [{ data: orders }, { data: items }] = await Promise.all([
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('order_items').select('*'),
  ])

  const ordersWithItems = (orders || []).map(order => ({
    ...order,
    order_items: (items || []).filter(i => i.order_id === order.id),
  }))

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">订单管理</h1>
      <OrdersClient orders={ordersWithItems as any || []} />
    </div>
  )
}
