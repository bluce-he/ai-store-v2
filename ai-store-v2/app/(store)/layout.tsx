import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/store/navbar'
import Footer from '@/components/store/footer'
import CartDrawer from '@/components/store/cart-drawer'
export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  let storeName: string | null | undefined
  let logoUrl: string | null | undefined
  try {
    const supabase = await createClient()
    const { data } = await supabase.from('store_settings').select('store_name, logo_url').eq('id', 'default').maybeSingle()
    storeName = data?.store_name
    logoUrl = data?.logo_url
  } catch {
    storeName = undefined
    logoUrl = undefined
  }
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar storeName={storeName} logoUrl={logoUrl} />
      <main className="flex-1 pt-[104px]">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
