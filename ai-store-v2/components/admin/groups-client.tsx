'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { ProductGroup, Product } from '@/types'

type ProductLite = Pick<Product, 'id' | 'name' | 'images' | 'price'>
interface GroupWithItems extends ProductGroup {
  product_group_items?: Array<{ id: string; product_id: string; sort_order: number; products?: ProductLite }>
}

export default function GroupsClient({
  groups,
  allProducts,
}: {
  groups: GroupWithItems[]
  allProducts: ProductLite[]
}) {
  const router = useRouter()
  const [newGroupName, setNewGroupName] = useState('')
  const [loading, setLoading] = useState(false)
  const [expandedGroup, setExpandedGroup] = useState<string|null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Record<string,string>>({})
  const createGroup = async () => {
    if(!newGroupName.trim()) return; setLoading(true)
    const supabase = createClient()
    await supabase.from('product_groups').insert({name:newGroupName.trim(),is_active:true})
    setNewGroupName(''); setLoading(false); router.refresh()
  }
  const deleteGroup = async (id: string) => {
    if(!confirm('确定删除该分组？')) return
    const supabase = createClient()
    await supabase.from('product_groups').delete().eq('id',id); router.refresh()
  }
  const addProductToGroup = async (groupId: string) => {
    const productId = selectedProduct[groupId]; if(!productId) return
    const supabase = createClient()
    await supabase.from('product_group_items').upsert({group_id:groupId,product_id:productId,sort_order:99})
    setSelectedProduct(s=>({...s,[groupId]:''})); router.refresh()
  }
  const removeFromGroup = async (itemId: string) => {
    const supabase = createClient()
    await supabase.from('product_group_items').delete().eq('id',itemId); router.refresh()
  }
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-gray-100 p-5 flex gap-3">
        <input value={newGroupName} onChange={e=>setNewGroupName(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')createGroup()}} className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black" placeholder="新分组名称（如：夏季新品、热销商品）" />
        <button onClick={createGroup} disabled={loading} className="px-5 py-2.5 bg-black text-white rounded-lg text-sm hover:bg-gray-900 disabled:opacity-50">创建分组</button>
      </div>
      {groups.map(group => {
        const items = group.product_group_items||[]
        const isOpen = expandedGroup===group.id
        const available = allProducts.filter(p=>!items.find(i=>i.product_id===p.id))
        return (
          <div key={group.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50" onClick={()=>setExpandedGroup(isOpen?null:group.id)}>
              <div className="flex items-center gap-3"><span className="font-medium">{group.name}</span><span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{items.length} 个商品</span></div>
              <div className="flex items-center gap-2">
                <button onClick={e=>{e.stopPropagation();deleteGroup(group.id)}} className="text-xs text-red-400 hover:text-red-600 px-2 py-1 hover:bg-red-50 rounded">删除分组</button>
                <span className="text-gray-400 text-sm">{isOpen?'▲':'▼'}</span>
              </div>
            </div>
            {isOpen && (
              <div className="border-t border-gray-50 p-5 space-y-4">
                <div className="flex gap-2">
                  <select value={selectedProduct[group.id]||''} onChange={e=>setSelectedProduct(s=>({...s,[group.id]:e.target.value}))} className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black">
                    <option value="">— 选择要添加的商品 —</option>
                    {available.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <button onClick={()=>addProductToGroup(group.id)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">添加</button>
                </div>
                <div className="space-y-2">
                  {items.map(item=>(
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-12 bg-gray-200 rounded overflow-hidden flex-shrink-0">{item.products?.images?.[0]&&<img src={item.products.images[0]} alt="" className="w-full h-full object-cover" />}</div>
                      <div className="flex-1 min-w-0"><p className="text-sm font-medium line-clamp-1">{item.products?.name}</p><p className="text-xs text-gray-400">${item.products?.price}</p></div>
                      <button onClick={()=>removeFromGroup(item.id)} className="text-xs text-red-400 hover:text-red-600 px-2 py-1 hover:bg-red-50 rounded">移除</button>
                    </div>
                  ))}
                  {items.length===0&&<p className="text-sm text-gray-400 text-center py-4">暂无商品，从上方选择添加</p>}
                </div>
              </div>
            )}
          </div>
        )
      })}
      {groups.length===0&&<div className="text-center py-12 text-gray-400">暂无分组，请先创建分组</div>}
    </div>
  )
}
