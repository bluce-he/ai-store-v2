export interface Product {
  id: string; created_at: string; updated_at: string; name: string; slug: string
  description: string | null; detail_description: string | null; price: number
  original_price: number | null; images: string[]; category_id: string | null
  group_id: string | null; stock: number; sku: string | null; is_active: boolean
  is_featured: boolean; sizes: string[]; colors: string[]; tags: string[]; sort_order: number
  sales?: number | null
}
export interface Category {
  id: string; created_at: string; name: string; slug: string; description: string | null
  image: string | null; parent_id: string | null; is_active: boolean; sort_order: number
}
export interface ProductGroup { id: string; created_at: string; name: string; description: string | null; is_active: boolean }
export interface ProductGroupItem { id: string; group_id: string; product_id: string; sort_order: number; products?: Product }
export interface NavCategory {
  id: string; created_at: string; name: string; slug: string; sort_order: number
  is_active: boolean; parent_id: string | null; product_group_id: string | null
  link: string | null; children?: NavCategory[]; product_groups?: ProductGroup | null
}
export interface Banner {
  id: string; created_at: string; title: string; subtitle: string | null; image: string
  link: string | null; button_text: string | null; is_active: boolean; sort_order: number
  position: 'hero' | 'secondary' | 'popup'; start_date: string | null; end_date: string | null
}
export interface HomepageSection {
  id: string; created_at: string; title: string; subtitle: string | null
  sort_order: number; is_active: boolean; homepage_section_groups?: HomepageSectionGroup[]
  homepage_section_products?: HomepageSectionProduct[]
}
export interface HomepageSectionGroup {
  id: string; section_id: string; product_group_id: string; sort_order: number
  product_groups?: ProductGroup & { product_group_items?: (ProductGroupItem & { products?: Product })[] }
}
export interface HomepageSectionProduct {
  id: string; section_id: string; product_id: string; sort_order: number
  products?: Product | null
}
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded' | 'failed'
export type ShippingStatus = 'pending' | 'shipped' | 'in_transit' | 'delivered' | 'failed'
export interface ShippingAddress {
  full_name: string; phone: string; email: string; country: string; state: string
  city: string; address_line1: string; address_line2?: string; postal_code: string
}
export interface Order {
  id: string; created_at: string; updated_at: string; order_number: string
  status: OrderStatus; payment_status: PaymentStatus; payment_method: string | null
  paypal_order_id: string | null; subtotal: number; shipping_fee: number; discount: number
  total: number; currency: string; coupon_code: string | null; customer_email: string
  customer_name: string; customer_phone: string | null; shipping_address: ShippingAddress
  notes: string | null; tracking_number: string | null; shipping_carrier: string | null
  shipping_status: ShippingStatus; shipped_at: string | null; delivered_at: string | null
}
export interface OrderItem {
  id: string; order_id: string; product_id: string; product_name: string
  product_image: string | null; price: number; quantity: number
  selected_size: string | null; selected_color: string | null; subtotal: number; products?: Product | null
}
export type OrderWithItems = Order & { order_items: OrderItem[] }
export interface Promotion {
  id: string; created_at: string; name: string; description: string | null
  discount_type: 'percentage' | 'fixed'; discount_value: number; product_ids: string[]
  category_ids: string[]; min_purchase: number; max_uses: number | null
  used_count: number; is_active: boolean; start_date: string | null; end_date: string | null
}
export interface Coupon {
  id: string; created_at: string; code: string; description: string | null
  discount_type: 'percentage' | 'fixed'; discount_value: number; min_purchase: number
  max_uses: number | null; used_count: number; is_active: boolean
  start_date: string | null; end_date: string | null
}
export interface StoreSettings {
  id: string
  store_name: string | null
  logo_url: string | null
  created_at?: string
  updated_at?: string
}
export interface PaymentSettings {
  id: string
  card_label: string | null
  card_description: string | null
  paypal_me_link: string | null
  created_at?: string
  updated_at?: string
}
export interface ContactSettings {
  id: string
  whatsapp_number: string | null
  email: string | null
  created_at?: string
  updated_at?: string
}
export interface CartItem {
  product_id: string; product: Product; quantity: number
  selected_size: string | null; selected_color: string | null
}
