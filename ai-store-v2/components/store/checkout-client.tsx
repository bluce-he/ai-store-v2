'use client'
import { useState } from 'react'
import { useCartStore } from '@/store/cart'
import { formatPrice, generateOrderNumber } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { PaymentSettings } from '@/types'

interface FormData { full_name:string;email:string;phone:string;country:string;state:string;city:string;address_line1:string;address_line2:string;postal_code:string;coupon:string }
type PaymentMethod = 'card' | 'paypal'

export default function CheckoutClient({ paymentSettings }: { paymentSettings: PaymentSettings | null }) {
  const { items, getSubtotal } = useCartStore()
  const router = useRouter()
  const [form, setForm] = useState<FormData>({ full_name:'',email:'',phone:'',country:'',state:'',city:'',address_line1:'',address_line2:'',postal_code:'',coupon:'' })
  const [loading, setLoading] = useState(false)
  const [method, setMethod] = useState<PaymentMethod>('paypal')
  const [discountAmount, setDiscountAmount] = useState(0)
  const [couponMessage, setCouponMessage] = useState('')
  const subtotal = getSubtotal()
  // 默认免运费，初始运费为 0，后续可在后台订单详情中单独调整
  const shipping = 0
  const total = Math.max(0, subtotal + shipping - discountAmount)
  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({...f, [k]: e.target.value}))
  const setSelect = (k: keyof FormData) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const countryOptions = [
    // Asia
    'China',
    'Hong Kong',
    'Macau',
    'Taiwan',
    'Japan',
    'South Korea',
    'Singapore',
    'Malaysia',
    'Thailand',
    'Vietnam',
    'Philippines',
    'Indonesia',
    'United Arab Emirates',
    'Saudi Arabia',
    'Qatar',
    // Europe (EU & major countries)
    'Germany',
    'France',
    'Italy',
    'Spain',
    'Portugal',
    'Netherlands',
    'Belgium',
    'Luxembourg',
    'Austria',
    'Switzerland',
    'Sweden',
    'Norway',
    'Denmark',
    'Finland',
    'Ireland',
    'Poland',
    'Czech Republic',
    'Hungary',
    'Greece',
    'Romania',
    'Bulgaria',
    'Croatia',
    'Slovakia',
    'Slovenia',
    'Estonia',
    'Latvia',
    'Lithuania',
    // Americas & Oceania
    'United States',
    'Canada',
    'Mexico',
    'Brazil',
    'Argentina',
    'Chile',
    'United Kingdom',
    'Australia',
    'New Zealand',
    // Fallback
    'Other',
  ]
  const chinaProvinces = [
    'Beijing',
    'Shanghai',
    'Guangdong',
    'Zhejiang',
    'Jiangsu',
    'Fujian',
    'Sichuan',
    'Chongqing',
    'Shandong',
    'Other',
  ]
  const guangdongCities = ['Guangzhou', 'Shenzhen', 'Foshan', 'Dongguan', 'Other']

  const validateCoupon = async (code: string) => {
    const supabase = createClient()
    const trimmed = code.trim().toUpperCase()
    if (!trimmed) {
      setDiscountAmount(0)
      setCouponMessage('')
      return
    }
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', trimmed)
      .eq('is_active', true)
      .maybeSingle()
    if (error || !data) {
      setDiscountAmount(0)
      setCouponMessage('Coupon is invalid or inactive.')
      return
    }
    const now = new Date()
    if (data.start_date && new Date(data.start_date) > now) {
      setDiscountAmount(0)
      setCouponMessage('Coupon is not active yet.')
      return
    }
    if (data.end_date && new Date(data.end_date) < now) {
      setDiscountAmount(0)
      setCouponMessage('Coupon has expired.')
      return
    }
    if (subtotal < (data.min_purchase || 0)) {
      setDiscountAmount(0)
      setCouponMessage(`Minimum order amount is $${data.min_purchase}.`)
      return
    }
    let disc = 0
    if (data.discount_type === 'percentage') {
      disc = (subtotal * data.discount_value) / 100
    } else {
      disc = data.discount_value
    }
    disc = Math.min(disc, subtotal)
    setDiscountAmount(disc)
    setCouponMessage(`Coupon applied: -${formatPrice(disc)}`)
  }
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!items.length) return
    setLoading(true)
    // 确保即使用户没有离开输入框也会校验并应用优惠券
    let finalDiscount = discountAmount
    if (form.coupon.trim()) {
      const supabase = createClient()
      const trimmed = form.coupon.trim().toUpperCase()
      const { data } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', trimmed)
        .eq('is_active', true)
        .maybeSingle()
      if (data) {
        const now = new Date()
        if (
          (!data.start_date || new Date(data.start_date) <= now) &&
          (!data.end_date || new Date(data.end_date) >= now) &&
          subtotal >= (data.min_purchase || 0)
        ) {
          if (data.discount_type === 'percentage') {
            finalDiscount = Math.min((subtotal * data.discount_value) / 100, subtotal)
          } else {
            finalDiscount = Math.min(data.discount_value, subtotal)
          }
          setDiscountAmount(finalDiscount)
        }
      }
    }
    const finalTotal = Math.max(0, subtotal + shipping - finalDiscount)
    const supabase = createClient()
    const orderNumber = generateOrderNumber()
    const shipping_address = { full_name:form.full_name, phone:form.phone, email:form.email, country:form.country, state:form.state, city:form.city, address_line1:form.address_line1, address_line2:form.address_line2, postal_code:form.postal_code }
    const { data: order, error } = await supabase.from('orders').insert({ order_number:orderNumber, status:'pending', payment_status:'unpaid', payment_method:method, subtotal, shipping_fee:shipping, discount:finalDiscount, total:finalTotal, currency:'USD', customer_email:form.email, customer_name:form.full_name, customer_phone:form.phone, shipping_address, coupon_code:form.coupon||null, shipping_status:'pending' }).select().single()
    if (error || !order) {
      alert(`Order failed: ${error?.message || 'Unknown error'}`)
      setLoading(false)
      return
    }
    const { error: itemsError } = await supabase.from('order_items').insert(
      items.map(item => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.product.name,
        product_image: item.product.images?.[0] || null,
        price: item.product.price,
        quantity: item.quantity,
        selected_size: item.selected_size,
        selected_color: item.selected_color,
        subtotal: item.product.price * item.quantity,
      }))
    )
    if (itemsError) {
      alert(`Order items failed: ${itemsError.message}`)
      setLoading(false)
      return
    }
    router.push(`/order-confirmation?order=${orderNumber}`)
  }
  if (!items.length) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <p className="text-xl mb-4">Your bag is empty</p>
      <a href="/products" className="underline text-gray-500">Continue shopping</a>
    </div>
  )
  const inputCls = "w-full border border-gray-200 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-black transition-colors"
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-8">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <h2 className="font-medium text-lg mb-4">Shipping Information</h2>
          <input className={inputCls} placeholder="Full Name *" value={form.full_name} onChange={set('full_name')} required />
          <div className="grid grid-cols-2 gap-3">
            <input className={inputCls} placeholder="Email *" type="email" value={form.email} onChange={set('email')} required />
            <input className={inputCls} placeholder="Phone" value={form.phone} onChange={set('phone')} />
          </div>
          <input className={inputCls} placeholder="Address Line 1 *" value={form.address_line1} onChange={set('address_line1')} required />
          <input className={inputCls} placeholder="Address Line 2" value={form.address_line2} onChange={set('address_line2')} />
          <div className="grid grid-cols-2 gap-3">
            {form.country === 'China' && chinaProvinces.includes(form.state) ? (
              <>
                <select
                  className={inputCls}
                  value={form.city}
                  onChange={setSelect('city')}
                  required
                >
                  <option value="">Select City *</option>
                  {(form.state === 'Guangdong' ? guangdongCities : ['Other']).map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  className={inputCls}
                  value={form.state}
                  onChange={setSelect('state')}
                >
                  <option value="">State / Province</option>
                  {chinaProvinces.map(p => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <>
                <input
                  className={inputCls}
                  placeholder="City *"
                  value={form.city}
                  onChange={set('city')}
                  required
                />
                <input
                  className={inputCls}
                  placeholder="State / Province"
                  value={form.state}
                  onChange={set('state')}
                />
              </>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input className={inputCls} placeholder="Postal Code *" value={form.postal_code} onChange={set('postal_code')} required />
            <select
              className={inputCls}
              value={form.country}
              onChange={e => {
                const value = e.target.value
                setForm(f => ({
                  ...f,
                  country: value,
                  // 切换国家时，省份和城市重置，避免旧值不匹配
                  state: value === 'China' ? f.state : '',
                  city: value === 'China' ? f.city : '',
                }))
              }}
              required
            >
              <option value="">Country *</option>
              {countryOptions.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <input
            className={inputCls}
            placeholder="Coupon Code"
            value={form.coupon}
            onChange={set('coupon')}
            onBlur={e => validateCoupon(e.target.value)}
          />
          {couponMessage && <p className="text-xs text-gray-500">{couponMessage}</p>}
        </div>
        <div>
          <h2 className="font-medium text-lg mb-4">Order Summary</h2>
          <div className="border rounded-lg divide-y">
            {items.map(item => (
              <div key={`${item.product_id}__${item.selected_size}__${item.selected_color}`} className="flex items-center gap-3 p-4">
                <div className="w-16 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                  {item.product.images?.[0] && <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                  {item.selected_size && <p className="text-xs text-gray-400">Size: {item.selected_size}</p>}
                  {item.selected_color && <p className="text-xs text-gray-400">Color: {item.selected_color}</p>}
                  <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium">{formatPrice(item.product.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t pt-4">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span>{shipping===0?'FREE':formatPrice(shipping)}</span></div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Coupon Discount</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-lg border-t pt-2"><span>Total</span><span>{formatPrice(total)}</span></div>
          </div>
          <div className="mt-6 space-y-3 border-t pt-4">
            <h3 className="text-sm font-medium">Payment Method</h3>
            <div className="space-y-2 text-sm">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  className="mt-1"
                  name="payment"
                  value="card"
                  checked={method === 'card'}
                  onChange={() => setMethod('card')}
                />
                <div>
                  <p className="font-medium">
                    {paymentSettings?.card_label || 'Credit Card / Bank Transfer'}
                  </p>
                  {paymentSettings?.card_description && (
                    <p className="text-xs text-gray-500 whitespace-pre-line">
                      {paymentSettings.card_description}
                    </p>
                  )}
                  {!paymentSettings?.card_description && (
                    <p className="text-xs text-gray-400">
                      我们收到订单后会通过邮件或电话联系你完成信用卡/转账支付。
                    </p>
                  )}
                </div>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  className="mt-1"
                  name="payment"
                  value="paypal"
                  checked={method === 'paypal'}
                  onChange={() => setMethod('paypal')}
                />
                <div>
                  <p className="font-medium">PayPal</p>
                  <p className="text-xs text-gray-500">
                    下单后会跳转到你的 PayPal.me 页面完成付款。
                  </p>
                  {paymentSettings?.paypal_me_link && (
                    <p className="text-[11px] text-gray-400 mt-1 break-all">
                      链接：{paymentSettings.paypal_me_link}
                    </p>
                  )}
                </div>
              </label>
            </div>
          </div>
          <button type="submit" disabled={loading} className="mt-4 w-full bg-black text-white py-4 text-sm font-medium tracking-widest hover:bg-gray-900 transition-colors rounded disabled:opacity-50">
            {loading ? 'PLACING ORDER...' : 'PLACE ORDER & PAY'}
          </button>
        </div>
      </form>
    </div>
  )
}
