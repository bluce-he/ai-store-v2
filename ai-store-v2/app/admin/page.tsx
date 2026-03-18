import { createClient } from '@/lib/supabase/server'
import { formatPrice, formatDateCN } from '@/lib/utils'
import Link from 'next/link'
export default async function AdminDashboard() {
  const supabase = await createClient()
  const today = new Date(); today.setHours(0,0,0,0)
  const weekAgo = new Date(Date.now() - 7*86400000)
  const [{ data: recentOrders },{ data: weekRevData },{ count: pendingCount },{ count: todayCount }] = await Promise.all([
    supabase.from('orders').select('id,order_number,customer_name,total,status,created_at').order('created_at',{ascending:false}).limit(5),
    supabase.from('orders').select('total').gte('created_at',weekAgo.toISOString()).eq('payment_status','paid'),
    supabase.from('orders').select('*',{count:'exact',head:true}).eq('shipping_status','pending').eq('payment_status','paid'),
    supabase.from('orders').select('*',{count:'exact',head:true}).gte('created_at',today.toISOString()),
  ])
  const weekRevenue = weekRevData?.reduce((s,o) => s+o.total, 0) || 0
  const statusColor: Record<string,string> = { pending:'bg-yellow-100 text-yellow-700', confirmed:'bg-blue-100 text-blue-700', processing:'bg-purple-100 text-purple-700', shipped:'bg-green-100 text-green-700', delivered:'bg-gray-100 text-gray-600', cancelled:'bg-red-100 text-red-600' }
  const statusMap: Record<string,string> = { pending:'待确认', confirmed:'已确认', processing:'处理中', shipped:'已发货', delivered:'已送达', cancelled:'已取消' }
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">仪表盘</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[{label:'今日订单',value:todayCount||0,unit:'单'},{label:'本周收入',value:formatPrice(weekRevenue),unit:''},{label:'待发货',value:pendingCount||0,unit:'单'},{label:'最新订单',value:recentOrders?.length||0,unit:'条'}].map(card => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-100 p-5">
            <p className="text-sm text-gray-400 mb-1">{card.label}</p>
            <p className="text-2xl font-bold">{card.value}<span className="text-sm font-normal text-gray-400 ml-1">{card.unit}</span></p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
          <h2 className="font-semibold">最新订单</h2>
          <Link href="/admin/orders" className="text-sm text-gray-400 hover:text-black">查看全部 →</Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentOrders?.map(order => (
            <div key={order.id} className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="text-sm font-medium font-mono">{order.order_number}</p>
                <p className="text-xs text-gray-400">{order.customer_name} · {formatDateCN(order.created_at)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[order.status]||'bg-gray-100 text-gray-600'}`}>{statusMap[order.status]||order.status}</span>
                <span className="text-sm font-semibold">{formatPrice(order.total)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
