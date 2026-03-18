import { createClient } from '@/lib/supabase/server'
import OrderConfirmationClient from '@/components/store/order-confirmation-client'
import type { Metadata } from 'next'

export const revalidate = 0
export const metadata: Metadata = { title: 'Order Confirmation' }

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const params = await searchParams
  const orderNumber = params.order

  if (!orderNumber) {
    return (
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-2xl font-bold mb-4">Order not found</h1>
        <p className="text-gray-500 text-sm">
          Missing order number. Please go back to your bag and try again.
        </p>
      </div>
    )
  }

  const supabase = await createClient()
  const [{ data: order }, { data: items }, { data: paymentSettings }] = await Promise.all([
    supabase.from('orders').select('*').eq('order_number', orderNumber).maybeSingle(),
    supabase.from('order_items').select('*').order('created_at', { ascending: true }),
    supabase.from('payment_settings').select('*').eq('id', 'default').maybeSingle(),
  ])

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-2xl font-bold mb-4">Order not found</h1>
        <p className="text-gray-500 text-sm">
          We could not find this order. Please contact support if this keeps happening.
        </p>
      </div>
    )
  }

  const orderItems = (items || []).filter((i: any) => i.order_id === order.id)

  return (
    <OrderConfirmationClient
      order={order as any}
      items={orderItems as any}
      paymentSettings={paymentSettings as any}
    />
  )
}

