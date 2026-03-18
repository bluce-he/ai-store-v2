'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function ProductRowActions({ productId, isActive }: { productId: string; isActive: boolean }) {
  const router = useRouter()

  const toggleActive = async () => {
    const supabase = createClient()
    await supabase.from('products').update({ is_active: !isActive }).eq('id', productId)
    router.refresh()
  }

  const deleteProduct = async () => {
    if (!confirm('确定删除该商品？删除后不可恢复。')) return
    const supabase = createClient()
    await supabase.from('product_group_items').delete().eq('product_id', productId)
    await supabase.from('products').delete().eq('id', productId)
    router.refresh()
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Link href={`/admin/products/${productId}/edit`} className="text-sm text-blue-600 hover:underline">
        编辑
      </Link>
      <button
        type="button"
        onClick={toggleActive}
        className={`text-sm px-2 py-0.5 rounded border transition-colors ${isActive ? 'border-amber-200 text-amber-700 hover:bg-amber-50' : 'border-green-200 text-green-700 hover:bg-green-50'}`}
      >
        {isActive ? '下架' : '上架'}
      </button>
      <button
        type="button"
        onClick={deleteProduct}
        className="text-sm text-red-500 hover:text-red-700 hover:underline"
      >
        删除
      </button>
    </div>
  )
}
