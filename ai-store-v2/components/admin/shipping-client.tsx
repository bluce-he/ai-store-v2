'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDateCN } from '@/lib/utils'

type ShippingOrder = {
  id: string
  order_number: string
  customer_name: string
  customer_email?: string | null
  shipping_carrier?: string | null
  tracking_number?: string | null
  shipping_status?: string | null
  shipped_at?: string | null
  status?: string | null
  total?: number | null
}

const statusMap: Record<string, string> = {
  pending: '待发货',
  shipped: '已发货',
  in_transit: '运输中',
  delivered: '已送达',
  failed: '异常',
}

const statusColor: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  shipped: 'bg-blue-100 text-blue-700',
  in_transit: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
}

export default function ShippingClient({ orders }: { orders: ShippingOrder[] }) {
  const [list, setList] = useState<ShippingOrder[]>(orders)
  const [savingId, setSavingId] = useState<string | null>(null)

  const handleTrackingChange = async (order: ShippingOrder, newTracking: string) => {
    const trimmed = newTracking.trim()
    if (trimmed === (order.tracking_number || '')) return
    setSavingId(order.id)
    const supabase = createClient()

    await supabase
      .from('orders')
      .update({ tracking_number: trimmed || null })
      .eq('id', order.id)

    setList(prev =>
      prev.map(o => (o.id === order.id ? { ...o, tracking_number: trimmed || null } : o)),
    )

    // 异步触发邮件通知，不阻塞界面
    if (order.customer_email) {
      try {
        await fetch('/api/order-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'tracking_updated',
            orderId: order.id,
            orderNumber: order.order_number,
            email: order.customer_email,
            trackingNumber: trimmed,
            carrier: order.shipping_carrier,
          }),
        })
      } catch {
        // 忽略邮件发送错误，避免影响操作
      }
    }

    setSavingId(null)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr>
            {['订单号', '客户', '发货方式', '跟踪单号', '发货状态', '发货时间'].map(h => (
              <th
                key={h}
                className="text-left text-xs font-medium text-gray-500 px-4 py-3"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {list.map(order => (
            <tr key={order.id} className="hover:bg-gray-50/50">
              <td className="px-4 py-3 font-mono text-sm font-medium">
                {order.order_number}
              </td>
              <td className="px-4 py-3 text-sm">{order.customer_name}</td>
              <td className="px-4 py-3 text-sm text-gray-500">
                {order.shipping_carrier || '—'}
              </td>
              <td className="px-4 py-3">
                <input
                  defaultValue={order.tracking_number || ''}
                  onBlur={e => handleTrackingChange(order, e.target.value)}
                  placeholder="输入或修改跟踪单号"
                  className="w-48 border border-gray-200 rounded-lg px-2 py-1 text-sm font-mono focus:outline-none focus:border-black"
                />
                {savingId === order.id && (
                  <span className="ml-2 text-xs text-gray-400">保存中...</span>
                )}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    statusColor[order.shipping_status || 'pending']
                  }`}
                >
                  {statusMap[order.shipping_status || 'pending']}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-gray-400">
                {order.shipped_at ? formatDateCN(order.shipped_at) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!list.length && (
        <div className="text-center py-12 text-gray-400">暂无发货记录</div>
      )}
    </div>
  )
}

