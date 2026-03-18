import { createClient } from '@/lib/supabase/server'
import ContactsClient from '@/components/admin/contacts-client'

export default async function ContactsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('contact_settings').select('*').eq('id', 'default').maybeSingle()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">联系方式管理</h1>
      <ContactsClient initial={data as any || null} />
    </div>
  )
}

