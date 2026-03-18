import { createClient } from '@/lib/supabase/server'
import HeroBanner from '@/components/store/hero-banner'
import HomeSections from '@/components/store/home-sections'
import PromoStrip from '@/components/store/promo-strip'
import type { Metadata } from 'next'
export const revalidate = 60
export async function generateMetadata(): Promise<Metadata> {
  try {
    const supabase = await createClient()
    const { data } = await supabase.from('store_settings').select('store_name').eq('id', 'default').maybeSingle()
    const name = data?.store_name?.trim() || 'LUXE'
    return { title: `${name} — Premium Fashion` }
  } catch {
    return { title: 'LUXE — Premium Fashion' }
  }
}
export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: banners }, { data: sections }, { data: promotions }, { data: coupons }] = await Promise.all([
    supabase.from('banners').select('*').eq('is_active', true).eq('position', 'hero').order('sort_order'),
    supabase
      .from('homepage_sections')
      .select(
        `*,
         homepage_section_groups(*, product_groups(*, product_group_items(*, products(*)))),
         homepage_section_products(*, products(*))`,
      )
      .eq('is_active', true)
      .order('sort_order'),
    supabase.from('promotions').select('id,name,discount_type,discount_value,min_purchase,is_active,start_date,end_date'),
    supabase.from('coupons').select('id,code,discount_type,discount_value,min_purchase,is_active,start_date,end_date'),
  ])
  return (
    <>
      <HeroBanner banners={banners || []} />
      <PromoStrip promotions={(promotions as any) || []} coupons={(coupons as any) || []} />
      <HomeSections sections={sections || []} />
      <section className="border-y border-gray-100 bg-gray-50 py-10 mt-16">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: '🚚', title: 'Free Shipping', desc: 'On orders over $150' },
            { icon: '↩️', title: 'Easy Returns', desc: '30-day return policy' },
            { icon: '🔒', title: 'Secure Payment', desc: 'PayPal protected' },
            { icon: '⭐', title: 'Premium Quality', desc: 'Curated collections' },
          ].map(item => (
            <div key={item.title} className="flex flex-col items-center gap-2">
              <span className="text-2xl">{item.icon}</span>
              <p className="font-medium text-sm">{item.title}</p>
              <p className="text-xs text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
