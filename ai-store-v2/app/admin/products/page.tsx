import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import ProductRowActions from '@/components/admin/product-row-actions'
export default async function AdminProductsPage() {
  const supabase = await createClient()
  const { data: products } = await supabase.from('products').select('*, categories(name), product_groups(name)').order('sort_order').order('created_at',{ascending:false})
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">商品管理</h1>
        <div className="flex gap-2">
          <Link href="/admin/products/groups" className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">商品分组</Link>
          <Link href="/admin/products/new" className="px-4 py-2 bg-black text-white rounded-lg text-sm hover:bg-gray-900">+ 新建商品</Link>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['商品','分类','分组','价格','库存','状态','操作'].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {products?.map(product => (
              <tr key={product.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-12 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                      {product.images?.[0] && <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />}
                    </div>
                    <div><p className="text-sm font-medium line-clamp-1">{product.name}</p><p className="text-xs text-gray-400">{product.sku||'—'}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{(product.categories as any)?.name||'—'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{(product.product_groups as any)?.name||'—'}</td>
                <td className="px-4 py-3 text-sm font-medium">{formatPrice(product.price)}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${product.stock>10?'bg-green-100 text-green-700':product.stock>0?'bg-yellow-100 text-yellow-700':'bg-red-100 text-red-700'}`}>{product.stock}</span></td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${product.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{product.is_active?'上架':'下架'}</span></td>
                <td className="px-4 py-3"><ProductRowActions productId={product.id} isActive={product.is_active} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!products?.length && <div className="text-center py-16 text-gray-400">暂无商品，<Link href="/admin/products/new" className="text-black underline">新建第一个商品</Link></div>}
      </div>
    </div>
  )
}
