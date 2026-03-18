import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { formatPrice, getDiscountPct } from '@/lib/utils'
import ProductDetailClient from '@/components/store/product-detail-client'
import PromoStrip from '@/components/store/promo-strip'
import ProductReviews from '@/components/store/product-reviews'
import type { Metadata } from 'next'
export const revalidate = 60
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('products').select('name,description').eq('slug', slug).single()
  return { title: data?.name || 'Product', description: data?.description || '' }
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const [{ data: product }, { data: contact }, { data: promotions }, { data: coupons }] = await Promise.all([
    supabase.from('products').select('*, categories(*)').eq('slug', slug).eq('is_active', true).single(),
    supabase.from('contact_settings').select('*').eq('id', 'default').maybeSingle(),
    supabase.from('promotions').select('id,name,discount_type,discount_value,min_purchase,is_active,start_date,end_date').eq('is_active', true),
    supabase.from('coupons').select('id,code,discount_type,discount_value,min_purchase,is_active,start_date,end_date').eq('is_active', true),
  ])
  if (!product) notFound()
  const { data: reviews } = await supabase.from('reviews').select('*').eq('product_id', product.id).eq('is_visible', true).order('created_at', { ascending: false })
  const avgRating = reviews?.length ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length : 0
  supabase.from('page_views').insert({ path: `/products/${params.slug}`, product_id: product.id }).then(() => {})
  const baseDiscount = getDiscountPct(product.original_price, product.price)
  const bestPromo = (promotions || []).find((p: any) => p.is_active !== false)
  let finalPrice = product.price
  let finalDiscount = baseDiscount
  if (bestPromo) {
    if (bestPromo.discount_type === 'percentage') {
      finalPrice = product.price * (1 - bestPromo.discount_value / 100)
      finalDiscount = Math.max(baseDiscount, bestPromo.discount_value)
    } else if (bestPromo.discount_type === 'fixed') {
      finalPrice = Math.max(0, product.price - bestPromo.discount_value)
      finalDiscount = getDiscountPct(product.original_price, finalPrice)
    }
  }
  return (
    <div className="container mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
        <div className="space-y-3">
          {product.images?.length > 0 ? (
            <>
              <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-gray-100">
                <Image src={product.images[0]} alt={product.name} fill className="object-cover" priority sizes="(max-width:768px)100vw,50vw" />
                {finalDiscount > 0 && (
                  <span className="absolute top-4 left-4 bg-black text-white text-xs px-3 py-1 tracking-wider">
                    -{finalDiscount}%
                  </span>
                )}
              </div>
              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.slice(1, 5).map((img: string, i: number) => (
                    <div key={i} className="relative aspect-square overflow-hidden rounded bg-gray-100">
                      <Image src={img} alt={`${product.name} ${i + 2}`} fill className="object-cover" sizes="100px" />
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : <div className="aspect-[3/4] bg-gray-100 rounded-lg" />}
        </div>
        <div className="space-y-6">
          <h1 className="font-display text-3xl md:text-4xl font-bold">{product.name}</h1>
          {avgRating > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex">{[1,2,3,4,5].map(s => <span key={s} className={`text-lg ${s <= Math.round(avgRating) ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>)}</div>
              <span className="text-sm text-gray-500">{avgRating.toFixed(1)} ({reviews?.length} reviews)</span>
            </div>
          )}
          <div className="flex items-center gap-3">
            <span className="text-2xl font-semibold">{formatPrice(finalPrice)}</span>
            {product.original_price && <span className="text-gray-400 line-through">{formatPrice(product.original_price)}</span>}
            {finalDiscount > 0 && <span className="text-red-500 text-sm font-medium">Save {finalDiscount}%</span>}
          </div>
          <p className="text-sm text-gray-500">Sales: {(product as any).sales ?? 0}</p>
          <PromoStrip promotions={(promotions as any) || []} coupons={(coupons as any) || []} />
          {contact && (
            <div className="flex flex-wrap items-center gap-3">
              {contact.whatsapp_number && (
                <a
                  href={`https://wa.me/${encodeURIComponent(contact.whatsapp_number.replace(/[^\d]/g, ''))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Contact via WhatsApp
                </a>
              )}
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Contact via Email
                </a>
              )}
              {(contact as any).wechat_id && (
                <span className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-gray-300 text-xs font-medium text-gray-700">
                  Contact via WeChat
                </span>
              )}
            </div>
          )}
          {product.description && <p className="text-gray-600 leading-relaxed">{product.description}</p>}
          <ProductDetailClient product={product as any} />
          {product.detail_description && (
            <div className="border-t pt-6">
              <h3 className="font-medium mb-3">Product Details</h3>
              <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{product.detail_description}</div>
            </div>
          )}
        </div>
      </div>
      <ProductReviews productId={product.id} reviews={reviews || []} />
    </div>
  )
}
