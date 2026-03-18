'use client'

import { formatPrice } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { PaymentSettings } from '@/types'

type Props = {
  order: any
  items: any[]
  paymentSettings: PaymentSettings | null
}

export default function OrderConfirmationClient({ order, items, paymentSettings }: Props) {
  const router = useRouter()
  const displayTotal =
    typeof order.total === 'number'
      ? order.total
      : Math.max(
          0,
          (order.subtotal || 0) + (order.shipping_fee || 0) - (order.discount || 0),
        )

  const payWithPaypal = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('orders').select('*').eq('id', order.id).maybeSingle()
    const latest = data || order
    const base = (paymentSettings?.paypal_me_link || 'https://paypal.me/1789988').replace(/\/$/, '')
    const amount =
      typeof latest.total === 'number'
        ? latest.total
        : Math.max(
            0,
            (latest.subtotal || order.subtotal || 0) +
              (latest.shipping_fee || order.shipping_fee || 0) -
              (latest.discount || order.discount || 0),
          )
    const paypalUrl = `${base}/${amount.toFixed(2)}USD?note=${encodeURIComponent(
      latest.order_number,
    )}`
    window.open(paypalUrl, '_blank')
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-display text-3xl mb-4">Confirm Your Order</h1>
      <p className="text-sm text-gray-500 mb-6">
        Please review your order details carefully. If any information is incorrect, contact us
        before proceeding to payment.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <h2 className="font-medium text-lg">Order Summary</h2>
          <div className="border rounded-lg divide-y">
            {items.map(item => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-4"
              >
                <div className="w-16 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                  {item.product_image && (
                    <img
                      src={item.product_image}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{item.product_name}</p>
                  {item.selected_size && (
                    <p className="text-xs text-gray-400">Size: {item.selected_size}</p>
                  )}
                  {item.selected_color && (
                    <p className="text-xs text-gray-400">Color: {item.selected_color}</p>
                  )}
                  <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium">{formatPrice(item.subtotal)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-1 border-t pt-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>{order.shipping_fee === 0 ? 'FREE' : formatPrice(order.shipping_fee)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-lg border-t pt-2">
              <span>Total</span>
              <span>{formatPrice(displayTotal)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-medium text-lg">Shipping Information</h2>
          <div className="border rounded-lg p-4 text-sm text-gray-700 space-y-1">
            <p>{order.shipping_address?.full_name}</p>
            <p>{order.shipping_address?.address_line1}</p>
            {order.shipping_address?.address_line2 && <p>{order.shipping_address.address_line2}</p>}
            <p>
              {order.shipping_address?.city}, {order.shipping_address?.state}{' '}
              {order.shipping_address?.postal_code}
            </p>
            <p>{order.shipping_address?.country}</p>
            {order.customer_email && <p className="mt-2 text-gray-500 text-xs">Email: {order.customer_email}</p>}
            {order.customer_phone && <p className="text-gray-500 text-xs">Phone: {order.customer_phone}</p>}
          </div>

          <div className="border rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-medium">Payment</h3>
            <p className="text-xs text-gray-500">
              After you confirm, you will be redirected to PayPal.me to complete the payment.
            </p>
            <button
              type="button"
              onClick={payWithPaypal}
              className="w-full bg-black text-white py-3 text-sm font-medium tracking-widest hover:bg-gray-900 transition-colors rounded"
            >
              CONFIRM & PAY WITH PAYPAL
            </button>
            <button
              type="button"
              onClick={() => router.push('/checkout')}
              className="w-full mt-2 border border-gray-300 text-gray-700 py-2.5 text-xs font-medium tracking-wide rounded hover:bg-gray-50 transition-colors"
            >
              BACK TO CHECKOUT
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

