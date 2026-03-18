'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { formatPrice, formatDateCN } from '@/lib/utils'
import type { OrderWithItems } from '@/types'
const STATUS_MAP: Record<string,string> = { pending:'待确认', confirmed:'已确认', shipped:'已发货', delivered:'已送达', cancelled:'已取消', refunded:'已退款' }
const STATUS_COLOR: Record<string,string> = { pending:'bg-yellow-100 text-yellow-700', confirmed:'bg-blue-100 text-blue-700', shipped:'bg-green-100 text-green-700', delivered:'bg-gray-100 text-gray-600', cancelled:'bg-red-100 text-red-600', refunded:'bg-orange-100 text-orange-600' }
export default function OrdersClient({ orders }: { orders: OrderWithItems[] }) {
  const router = useRouter()
  const [list, setList] = useState<OrderWithItems[]>(orders)
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems|null>(null)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [carrier, setCarrier] = useState('')
  const [updating, setUpdating] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const filteredOrders = statusFilter==='all' ? list : list.filter(o=>o.status===statusFilter)
  const [priceEditing, setPriceEditing] = useState(false)
  const [subtotalInput, setSubtotalInput] = useState('')
  const [shippingInput, setShippingInput] = useState('')

  const deleteOrder = async (orderId: string) => {
    if (!window.confirm('确定要删除这个订单吗？此操作不可恢复。')) return
    const supabase = createClient()
    // 先删除子表，再删除订单本身
    await supabase.from('order_items').delete().eq('order_id', orderId)
    await supabase.from('orders').delete().eq('id', orderId)
    setList(prev => prev.filter(o => o.id !== orderId))
    setSelectedOrder(prev => (prev && prev.id === orderId ? null : prev))
    router.refresh()
  }
  const updateShipping = async () => {
    if(!selectedOrder||!trackingNumber.trim()) return
    setUpdating(true)
    const supabase = createClient()
    await supabase.from('orders').update({ tracking_number:trackingNumber, shipping_carrier:carrier, status:'shipped', shipping_status:'shipped', shipped_at:new Date().toISOString() }).eq('id',selectedOrder.id)
    setList(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, status:'shipped', shipping_status:'shipped', tracking_number:trackingNumber, shipping_carrier:carrier } : o))
    setUpdating(false); setSelectedOrder(null); setTrackingNumber(''); setCarrier(''); router.refresh()
  }
  const updateStatus = async (orderId: string, status: string) => {
    const supabase = createClient()
    await supabase.from('orders').update({status, payment_status: status==='confirmed'?'paid':undefined}).eq('id',orderId)
    setList(prev => prev.map(o => o.id === orderId ? { ...o, status, payment_status: status==='confirmed'?'paid':o.payment_status } : o))
    router.refresh()
  }

  const savePrices = async () => {
    if (!selectedOrder) return
    const newSubtotal = parseFloat(subtotalInput)
    const newShipping = parseFloat(shippingInput || '0')
    if (Number.isNaN(newSubtotal) || newSubtotal < 0 || Number.isNaN(newShipping) || newShipping < 0) {
      window.alert('请输入有效的金额')
      return
    }
    const newTotal = Math.max(0, newSubtotal + newShipping - (selectedOrder.discount || 0))
    const supabase = createClient()
    await supabase
      .from('orders')
      .update({ subtotal: newSubtotal, shipping_fee: newShipping, total: newTotal })
      .eq('id', selectedOrder.id)
    setList(prev =>
      prev.map(o =>
        o.id === selectedOrder.id
          ? { ...o, subtotal: newSubtotal, shipping_fee: newShipping, total: newTotal }
          : o,
      ),
    )
    setSelectedOrder(prev =>
      prev ? { ...prev, subtotal: newSubtotal, shipping_fee: newShipping, total: newTotal } : prev,
    )
    setPriceEditing(false)
  }
  return (
    <div className="flex gap-6 h-[calc(100vh-10rem)]">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex gap-2 mb-4 flex-wrap">
          {['all','pending','confirmed','shipped','delivered'].map(s=>(
            <button key={s} onClick={()=>setStatusFilter(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${statusFilter===s?'bg-black text-white':'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>{s==='all'?'全部':STATUS_MAP[s]}</button>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden flex flex-col flex-1">
          <div className="overflow-y-auto flex-1">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100 sticky top-0">
                <tr>{['订单号','客户','商品','金额','状态','时间','操作'].map(h=><th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredOrders.map(order=>(
                  <tr key={order.id} className="hover:bg-gray-50/50 cursor-pointer" onClick={()=>setSelectedOrder(order)}>
                    <td className="px-4 py-3"><p className="text-sm font-mono font-medium">{order.order_number}</p><p className="text-xs text-gray-400">{order.payment_status==='paid'?'✅已付款':'⏳待付款'}</p></td>
                    <td className="px-4 py-3"><p className="text-sm font-medium">{order.customer_name}</p><p className="text-xs text-gray-400">{order.customer_email}</p></td>
                    <td className="px-4 py-3 text-sm text-gray-500">{order.order_items?.length||0} 件</td>
                    <td className="px-4 py-3 text-sm font-semibold">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onClick={e=>e.stopPropagation()}
                        onChange={e=>updateStatus(order.id,e.target.value)}
                        className={`text-xs px-2 py-1 rounded-full border-0 font-medium cursor-pointer ${STATUS_COLOR[order.status]}`}
                      >
                        {Object.entries(STATUS_MAP).map(([v,l])=><option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">{formatDateCN(order.created_at)}</td>
                    <td className="px-4 py-3 space-x-2">
                      {order.status==='confirmed' && (
                        <button
                          onClick={e=>{e.stopPropagation();setSelectedOrder(order);setTrackingNumber(order.tracking_number||'');setCarrier(order.shipping_carrier||'')}}
                          className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg"
                        >
                          发货
                        </button>
                      )}
                      <button
                        onClick={e=>{e.stopPropagation();deleteOrder(order.id)}}
                        className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg"
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filteredOrders.length&&<div className="text-center py-12 text-gray-400">暂无订单</div>}
          </div>
        </div>
      </div>
      {selectedOrder&&(
        <div className="w-80 flex-shrink-0 bg-white rounded-xl border border-gray-100 p-5 overflow-y-auto">
          <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">订单详情</h3><button onClick={()=>setSelectedOrder(null)} className="text-gray-400 hover:text-black text-xl">×</button></div>
          <div className="space-y-4 text-sm">
            <div><p className="text-xs text-gray-400 mb-1">订单号</p><p className="font-mono font-medium">{selectedOrder.order_number}</p></div>
            <div><p className="text-xs text-gray-400 mb-1">客户信息</p><p className="font-medium">{selectedOrder.customer_name}</p><p className="text-gray-500">{selectedOrder.customer_email}</p>{selectedOrder.customer_phone&&<p className="text-gray-500">{selectedOrder.customer_phone}</p>}</div>
            <div><p className="text-xs text-gray-400 mb-1">收货地址</p><div className="text-gray-600 text-xs leading-relaxed"><p>{selectedOrder.shipping_address?.address_line1}</p>{selectedOrder.shipping_address?.address_line2&&<p>{selectedOrder.shipping_address.address_line2}</p>}<p>{selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state} {selectedOrder.shipping_address?.postal_code}</p><p>{selectedOrder.shipping_address?.country}</p></div></div>
            <div><p className="text-xs text-gray-400 mb-2">购买商品</p><div className="space-y-2">{selectedOrder.order_items?.map(item=><div key={item.id} className="flex gap-2 bg-gray-50 rounded-lg p-2"><div className="w-10 h-12 bg-gray-200 rounded overflow-hidden flex-shrink-0">{item.product_image&&<img src={item.product_image} alt="" className="w-full h-full object-cover" />}</div><div className="flex-1 min-w-0"><p className="text-xs font-medium line-clamp-1">{item.product_name}</p>{item.selected_size&&<p className="text-xs text-gray-400">尺码: {item.selected_size}</p>}{item.selected_color&&<p className="text-xs text-gray-400">颜色: {item.selected_color}</p>}<p className="text-xs text-gray-500">×{item.quantity} = {formatPrice(item.subtotal)}</p></div></div>)}</div></div>
            <div className="border-t pt-3 space-y-1">
              <div className="flex justify-between text-xs text-gray-500">
                <span>小计</span>
                <span>{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>运费</span>
                <span>{formatPrice(selectedOrder.shipping_fee ?? 0)}</span>
              </div>
              {selectedOrder.discount>0&&(
                <div className="flex justify-between text-xs text-green-600">
                  <span>优惠</span>
                  <span>-{formatPrice(selectedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-sm border-t pt-1">
                <span>合计</span>
                <span>{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>
            <div className="pt-3 space-y-2">
              <p className="text-xs text-gray-500">
                改价（可单独修改小计与运费，系统会自动重新计算合计。已完成的线上支付金额不会自动变更。）
              </p>
              {!priceEditing ? (
                <button
                  onClick={() => {
                    setPriceEditing(true)
                    setSubtotalInput(String(selectedOrder.subtotal ?? 0))
                    setShippingInput(String(selectedOrder.shipping_fee ?? 0))
                  }}
                  className="w-full text-xs border border-gray-200 rounded-lg py-1.5 hover:bg-gray-50"
                >
                  修改小计/运费
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-10 text-right">小计</span>
                    <input
                      type="number"
                      className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs"
                      value={subtotalInput}
                      onChange={e => setSubtotalInput(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-10 text-right">运费</span>
                    <input
                      type="number"
                      className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs"
                      value={shippingInput}
                      onChange={e => setShippingInput(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={savePrices}
                      className="text-xs px-3 py-1.5 rounded-lg bg-black text-white"
                    >
                      保存
                    </button>
                    <button
                      onClick={() => setPriceEditing(false)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-gray-200"
                    >
                      取消
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="border-t pt-4 space-y-3">
              <p className="font-medium text-xs text-gray-500 uppercase tracking-wider">上传发货信息</p>
              <div><label className="text-xs text-gray-500 mb-1 block">快递公司</label><input value={carrier} onChange={e=>setCarrier(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black" placeholder="FedEx / UPS / DHL" /></div>
              <div><label className="text-xs text-gray-500 mb-1 block">跟踪单号</label><input value={trackingNumber} onChange={e=>setTrackingNumber(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black" placeholder="输入快递跟踪号" /></div>
              {selectedOrder.tracking_number&&<p className="text-xs text-green-600">✓ 已有跟踪号: {selectedOrder.tracking_number}</p>}
              <button onClick={updateShipping} disabled={updating||!trackingNumber.trim()} className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">{updating?'更新中...':'确认发货'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
