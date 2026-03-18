'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Product } from '@/types'

export default function SalesClient({ products }: { products: Pick<Product, 'id' | 'name' | 'slug' | 'sales'>[] }) {
  const [list, setList] = useState(products)
  const [savingId, setSavingId] = useState<string | null>(null)

  const updateSales = async (id: string, value: string) => {
    const sales = Number(value)
    if (Number.isNaN(sales) || sales < 0) return
    setSavingId(id)
    const supabase = createClient()
    await supabase.from('products').update({ sales }).eq('id', id)
    setList(prev => prev.map(p => (p.id === id ? { ...p, sales } : p)))
    setSavingId(null)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Product</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Slug</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Sales</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {list.map(p => (
            <tr key={p.id} className="hover:bg-gray-50/50">
              <td className="px-4 py-3 text-sm">{p.name}</td>
              <td className="px-4 py-3 text-xs text-gray-400">{p.slug}</td>
              <td className="px-4 py-3">
                <input
                  type="number"
                  min={0}
                  defaultValue={p.sales ?? 0}
                  onBlur={e => updateSales(p.id, e.target.value)}
                  className="w-24 border border-gray-200 rounded-lg px-2 py-1 text-sm"
                />
                {savingId === p.id && <span className="ml-2 text-xs text-gray-400">Saving...</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!list.length && <div className="text-center py-10 text-gray-400">暂无商品</div>}
    </div>
  )
}

