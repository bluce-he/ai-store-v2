import { createClient } from '@/lib/supabase/server'
import DecorationClient from '@/components/admin/decoration-client'
export default async function DecorationPage() {
  const supabase = await createClient()
  const [
    { data: storeSettings },
    { data: navItems },
    { data: banners },
    { data: sectionsRaw },
    { data: groups },
    { data: products },
    { data: sectionProducts },
  ] = await Promise.all([
    supabase.from('store_settings').select('*').eq('id', 'default').maybeSingle(),
    supabase.from('nav_categories').select('*, children:nav_categories!parent_id(*)').is('parent_id',null).order('sort_order'),
    supabase.from('banners').select('*').order('sort_order'),
    supabase.from('homepage_sections').select('*').order('sort_order'),
    supabase.from('product_groups').select('*').eq('is_active',true).order('name'),
    supabase.from('products').select('id,name,slug,price,original_price,images,is_active').order('name'),
    supabase.from('homepage_section_products').select('*, products(*)'),
  ])
  const sections = (sectionsRaw || []).map(section => ({
    ...section,
    homepage_section_products: (sectionProducts || []).filter(p => p.section_id === section.id),
  }))
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">装修页面</h1>
      <DecorationClient
        storeSettings={storeSettings}
        navItems={navItems as any || []}
        banners={banners || []}
        sections={sections as any || []}
        groups={groups || []}
        products={products as any || []}
      />
    </div>
  )
}
