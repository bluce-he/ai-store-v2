'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { PaymentSettings } from '@/types'

export default function PaymentsClient({ initial }: { initial: PaymentSettings | null }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    card_label: initial?.card_label || 'Credit Card',
    card_description: initial?.card_description || '',
    paypal_me_link: initial?.paypal_me_link || '',
  })
  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  const save = async () => {
    setLoading(true); setError('')
    const supabase = createClient()
    const { error } = await supabase
      .from('payment_settings')
      .upsert(
        {
          id: 'default',
          card_label: form.card_label || null,
          card_description: form.card_description || null,
          paypal_me_link: form.paypal_me_link || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
    setLoading(false)
    if (error) setError(error.message)
  }

  const inputCls =
    'w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black'

  return (
    <div className="max-w-2xl space-y-6">
      <p className="text-sm text-gray-500">
        配置前台结算页的支付方式。支持信用卡（线下收款）和 PayPal.me 跳转。
      </p>
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <div>
          <h2 className="font-semibold mb-1">信用卡收款信息</h2>
          <p className="text-xs text-gray-400 mb-3">
            这些信息只在结算页展示给客户，不会与支付网关自动联通。
          </p>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">支付方式标题</label>
              <input
                className={inputCls}
                value={form.card_label}
                onChange={set('card_label')}
                placeholder="例如：信用卡转账 / Bank Transfer"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">详细说明</label>
              <textarea
                className={`${inputCls} min-h-[90px] resize-y`}
                value={form.card_description}
                onChange={set('card_description')}
                placeholder={`可填写收款人姓名、银行账号、开户行等信息。\n例如：\n持卡人：XXX\n银行：XXX Bank\n卡号：**** 1234`}
              />
            </div>
          </div>
        </div>
        <div className="border-t pt-4">
          <h2 className="font-semibold mb-1">PayPal.me 链接</h2>
          <p className="text-xs text-gray-400 mb-3">
            客户选择 PayPal 支付时，将跳转到此链接。请填入完整的
            <code className="mx-1 rounded bg-gray-100 px-1.5 py-0.5 text-[11px]">https://paypal.me/…</code>
          </p>
          <input
            className={inputCls}
            value={form.paypal_me_link}
            onChange={set('paypal_me_link')}
            placeholder="例如：https://paypal.me/yourname"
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

