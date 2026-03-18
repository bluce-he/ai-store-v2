'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { formatDateCN } from '@/lib/utils'
interface Review { id:string; product_id:string; reviewer_name:string; rating:number; comment:string; is_visible:boolean; created_at:string; order_number:string|null; products?:{name:string;images:string[]} }
interface Product { id:string; name:string }
export default function ReviewsClient({ reviews, products }: { reviews:Review[]; products:Product[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ product_id:'', reviewer_name:'', rating:5, comment:'' })
  const saveReview = async () => {
    if(!form.product_id||!form.reviewer_name||!form.comment) return
    setLoading(true)
    const supabase = createClient()
    await supabase.from('reviews').insert({ product_id:form.product_id, reviewer_name:form.reviewer_name, rating:form.rating, comment:form.comment, is_visible:true })
    setLoading(false); setShowForm(false); setForm({product_id:'',reviewer_name:'',rating:5,comment:''}); router.refresh()
  }
  const toggleVisible = async (id:string, current:boolean) => {
    const supabase = createClient()
    await supabase.from('reviews').update({is_visible:!current}).eq('id',id); router.refresh()
  }
  const deleteReview = async (id:string) => {
    if(!confirm('确定删除该评价？')) return
    const supabase = createClient()
    await supabase.from('reviews').delete().eq('id',id); router.refresh()
  }
  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black"
  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button onClick={()=>setShowForm(!showForm)} className="px-4 py-2 bg-black text-white rounded-lg text-sm hover:bg-gray-900">+ 手动添加评价</button>
      </div>
      {showForm&&(
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h3 className="font-semibold">添加评价</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs text-gray-500 mb-1 block">选择商品 *</label><select className={inputCls} value={form.product_id} onChange={e=>setForm(f=>({...f,product_id:e.target.value}))}><option value="">— 选择商品 —</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div><label className="text-xs text-gray-500 mb-1 block">评价人名称 *</label><input className={inputCls} value={form.reviewer_name} onChange={e=>setForm(f=>({...f,reviewer_name:e.target.value}))} placeholder="如：Sarah M." /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">评分 *</label><div className="flex gap-1 mt-1">{[1,2,3,4,5].map(s=><button key={s} type="button" onClick={()=>setForm(f=>({...f,rating:s}))} className={`text-2xl transition-colors ${s<=form.rating?'text-yellow-400':'text-gray-300'}`}>★</button>)}</div></div>
          </div>
          <div><label className="text-xs text-gray-500 mb-1 block">评论内容 *</label><textarea className={inputCls} value={form.comment} onChange={e=>setForm(f=>({...f,comment:e.target.value}))} rows={4} placeholder="输入评价内容..." /></div>
          <div className="flex gap-3">
            <button onClick={()=>setShowForm(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">取消</button>
            <button onClick={saveReview} disabled={loading||!form.product_id||!form.reviewer_name||!form.comment} className="px-4 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50">{loading?'保存中...':'保存评价'}</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['商品','评价人','评分','评论','订单号','时间','状态','操作'].map(h=><th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {reviews.map(review=>(
              <tr key={review.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-10 bg-gray-100 rounded overflow-hidden flex-shrink-0">{review.products?.images?.[0]&&<img src={review.products.images[0]} alt="" className="w-full h-full object-cover" />}</div>
                    <p className="text-xs font-medium line-clamp-2 max-w-[100px]">{review.products?.name}</p>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-medium">{review.reviewer_name}</td>
                <td className="px-4 py-3"><div className="flex">{[1,2,3,4,5].map(s=><span key={s} className={`text-sm ${s<=review.rating?'text-yellow-400':'text-gray-200'}`}>★</span>)}</div></td>
                <td className="px-4 py-3 text-xs text-gray-600 max-w-[200px]"><p className="line-clamp-2">{review.comment}</p></td>
                <td className="px-4 py-3 text-xs font-mono text-gray-400">{review.order_number||'—'}</td>
                <td className="px-4 py-3 text-xs text-gray-400">{formatDateCN(review.created_at)}</td>
                <td className="px-4 py-3"><button onClick={()=>toggleVisible(review.id,review.is_visible)} className={`text-xs px-2 py-0.5 rounded-full ${review.is_visible?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{review.is_visible?'已显示':'已隐藏'}</button></td>
                <td className="px-4 py-3"><button onClick={()=>deleteReview(review.id)} className="text-xs text-red-400 hover:text-red-600">删除</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!reviews.length&&<div className="text-center py-12 text-gray-400">暂无评价</div>}
      </div>
    </div>
  )
}
