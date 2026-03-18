'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { ContactSettings } from '@/types'

export default function ContactsClient({ initial }: { initial: ContactSettings | null }) {
  const [form, setForm] = useState({
    whatsapp_number: initial?.whatsapp_number || '',
    email: initial?.email || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const save = async () => {
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase
      .from('contact_settings')
      .upsert(
        {
          id: 'default',
          whatsapp_number: form.whatsapp_number || null,
          email: form.email || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      )
    setLoading(false)
    if (error) setError(error.message)
  }

  const inputCls =
    'w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black'

  return (
    <div className="max-w-xl space-y-6">
      <p className="text-sm text-gray-500">
        配置前台商品详情页的联系按钮（WhatsApp / Email）。
      </p>
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">WhatsApp Number</label>
          <input
            className={inputCls}
            value={form.whatsapp_number}
            onChange={e => setForm(f => ({ ...f, whatsapp_number: e.target.value }))}
            placeholder="例如：+8613812345678"
          />
          <p className="text-[11px] text-gray-400 mt-1">
            只用于生成
            <code className="mx-1 rounded bg-gray-100 px-1.5 py-0.5 text-[10px]">https://wa.me/</code>
            链接，前台不会展示完整号码。
          </p>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Contact Email</label>
          <input
            className={inputCls}
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            placeholder="例如：support@example.com"
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="button"
          onClick={save}
          disabled={loading}
          className="px-4 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50"
        >
          {loading ? '保存中…' : '保存设置'}
        </button>
      </div>
    </div>
  )
}

