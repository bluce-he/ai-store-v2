import { createClient } from '@/lib/supabase/server'
import PaymentsClient from '@/components/admin/payments-client'

export default async function PaymentsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('payment_settings').select('*').eq('id', 'default').maybeSingle()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">支付管理</h1>
      <PaymentsClient initial={data || null} />
    </div>
  )
}

