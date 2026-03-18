import { createClient } from '@/lib/supabase/server'
import CheckoutClient from '@/components/store/checkout-client'
import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Checkout' }
export default async function CheckoutPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('payment_settings').select('*').eq('id', 'default').maybeSingle()
  return <CheckoutClient paymentSettings={data || null} />
}
