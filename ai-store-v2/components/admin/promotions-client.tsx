'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Promotion, Coupon } from '@/types'
export default function PromotionsClient({ promotions, coupons }: { promotions:Promotion[]; coupons:Coupon[] }) {
  const router = useRouter()
  const [tab, setTab] = useState<'promotions'|'coupons'>('promotions')
  const [showPromoForm, setShowPromoForm] = useState(false)
  const [showCouponForm, setShowCouponForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [promoError, setPromoError] = useState('')
  const [couponError, setCouponError] = useState('')
  const [promoForm, setPromoForm] = useState({ name:'', description:'', discount_type:'percentage', discount_value:'', min_purchase:'0', max_uses:'', start_date:'', end_date:'' })
  const [couponForm, setCouponForm] = useState({ code:'', description:'', discount_type:'percentage', discount_value:'', min_purchase:'0', max_uses:'', start_date:'', end_date:'' })
  const savePromo = async () => {
    setLoading(true); setPromoError('')
    const supabase = createClient()
    const today = new Date().toISOString().slice(0, 10)
    const startTime: string = (promoForm.start_date && promoForm.start_date.trim()) ? `${promoForm.start_date.trim()}T00:00:00.000Z` : `${today}T00:00:00.000Z`
    const endTime: string = (promoForm.end_date && promoForm.end_date.trim()) ? `${promoForm.end_date.trim()}T23:59:59.000Z` : `${today}T23:59:59.000Z`
    // type 与表单一致：'percentage' | 'fixed'（需在 Supabase 中执行 fix_promotions_type_check.sql）
    const payload = {
      name: promoForm.name,
      description: promoForm.description || null,
      type: promoForm.discount_type,
      applies_to: 'all' as const,
      discount_type: promoForm.discount_type as 'percentage' | 'fixed',
      discount_value: parseFloat(promoForm.discount_value),
      min_purchase: parseFloat(promoForm.min_purchase) || 0,
      max_uses: promoForm.max_uses ? parseInt(promoForm.max_uses, 10) : null,
      is_active: true,
      used_count: 0,
      product_ids: [] as string[],
      category_ids: [] as string[],
      start_date: promoForm.start_date || null,
      end_date: promoForm.end_date || null,
      start_time: startTime,
      end_time: endTime,
    }
    const { error } = await supabase.from('promotions').insert(payload)
    setLoading(false)
    if (error) { setPromoError(error.message); return }
    setShowPromoForm(false); setPromoForm({ name:'', description:'', discount_type:'percentage', discount_value:'', min_purchase:'0', max_uses:'', start_date:'', end_date:'' }); router.refresh()
  }
  const saveCoupon = async () => {
    setLoading(true); setCouponError('')
    const supabase = createClient()
    const { error } = await supabase.from('coupons').insert({ code:couponForm.code.toUpperCase(), description:couponForm.description||null, discount_type:couponForm.discount_type as any, discount_value:parseFloat(couponForm.discount_value), min_purchase:parseFloat(couponForm.min_purchase)||0, max_uses:couponForm.max_uses?parseInt(couponForm.max_uses):null, is_active:true, used_count:0, start_date:couponForm.start_date||null, end_date:couponForm.end_date||null })
    setLoading(false)
    if (error) { setCouponError(error.message); return }
    setShowCouponForm(false); setCouponForm({ code:'', description:'', discount_type:'percentage', discount_value:'', min_purchase:'0', max_uses:'', start_date:'', end_date:'' }); router.refresh()
  }
  const toggleActive = async (table:'promotions'|'coupons', id:string, current:boolean) => { const supabase=createClient(); await supabase.from(table).update({is_active:!current}).eq('id',id); router.refresh() }
  const deleteItem = async (table:'promotions'|'coupons', id:string) => { if(!confirm('确定删除？')) return; const supabase=createClient(); await supabase.from(table).delete().eq('id',id); router.refresh() }
  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black"
  const labelCls = "text-xs text-gray-500 mb-1 block"
  return (
    <div className="space-y-5">
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button onClick={()=>setTab('promotions')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab==='promotions'?'bg-white shadow-sm text-black':'text-gray-500 hover:text-black'}`}>打折活动</button>
        <button onClick={()=>setTab('coupons')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab==='coupons'?'bg-white shadow-sm text-black':'text-gray-500 hover:text-black'}`}>优惠券</button>
      </div>
      {tab==='promotions'&&(
        <div>
          <div className="flex justify-end mb-4"><button onClick={()=>setShowPromoForm(!showPromoForm)} className="px-4 py-2 bg-black text-white rounded-lg text-sm">+ 新建活动</button></div>
          {showPromoForm&&(
            <div className="bg-white rounded-xl border border-gray-100 p-6 mb-5 space-y-4">
              <h3 className="font-semibold">新建打折活动</h3>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelCls}>活动名称 *</label><input className={inputCls} value={promoForm.name} onChange={e=>setPromoForm(f=>({...f,name:e.target.value}))} placeholder="夏季大促" /></div>
                <div><label className={labelCls}>折扣类型</label><select className={inputCls} value={promoForm.discount_type} onChange={e=>setPromoForm(f=>({...f,discount_type:e.target.value}))}><option value="percentage">百分比 (%)</option><option value="fixed">固定金额 ($)</option></select></div>
                <div><label className={labelCls}>{promoForm.discount_type==='percentage'?'折扣比例 (输入20=8折)':'减免金额 ($)'}</label><input type="number" className={inputCls} value={promoForm.discount_value} onChange={e=>setPromoForm(f=>({...f,discount_value:e.target.value}))} placeholder="20" /></div>
                <div><label className={labelCls}>最低消费 ($)</label><input type="number" className={inputCls} value={promoForm.min_purchase} onChange={e=>setPromoForm(f=>({...f,min_purchase:e.target.value}))} /></div>
                <div><label className={labelCls}>最大使用次数（空=不限）</label><input type="number" className={inputCls} value={promoForm.max_uses} onChange={e=>setPromoForm(f=>({...f,max_uses:e.target.value}))} /></div>
                <div><label className={labelCls}>活动描述</label><input className={inputCls} value={promoForm.description} onChange={e=>setPromoForm(f=>({...f,description:e.target.value}))} /></div>
                <div><label className={labelCls}>开始日期</label><input type="date" className={inputCls} value={promoForm.start_date} onChange={e=>setPromoForm(f=>({...f,start_date:e.target.value}))} /></div>
                <div><label className={labelCls}>结束日期</label><input type="date" className={inputCls} value={promoForm.end_date} onChange={e=>setPromoForm(f=>({...f,end_date:e.target.value}))} /></div>
              </div>
              {promoError&&<p className="text-sm text-red-500">{promoError}</p>}
              <div className="flex gap-3"><button onClick={()=>setShowPromoForm(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">取消</button><button onClick={savePromo} disabled={loading||!promoForm.name||!promoForm.discount_value} className="px-4 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50">{loading?'保存中...':'保存'}</button></div>
            </div>
          )}
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-100"><tr>{['活动名称','折扣','最低消费','使用次数','日期','状态','操作'].map(h=><th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-gray-50">{promotions.map(p=><tr key={p.id} className="hover:bg-gray-50/50"><td className="px-4 py-3"><p className="text-sm font-medium">{p.name}</p><p className="text-xs text-gray-400">{p.description}</p></td><td className="px-4 py-3 text-sm">{((p.type??p.discount_type)==='percentage'||(p.type??p.discount_type)==='percent')?`${p.discount_value}% off`:`-$${p.discount_value}`}</td><td className="px-4 py-3 text-sm text-gray-500">${p.min_purchase}</td><td className="px-4 py-3 text-sm text-gray-500">{p.used_count}{p.max_uses?`/${p.max_uses}`:''}</td><td className="px-4 py-3 text-xs text-gray-400">{(p.start_time||p.start_date)?String(p.start_time||p.start_date).slice(0,10):'—'} ~ {(p.end_time||p.end_date)?String(p.end_time||p.end_date).slice(0,10):'—'}</td><td className="px-4 py-3"><button onClick={()=>toggleActive('promotions',p.id,p.is_active)} className={`text-xs px-2 py-0.5 rounded-full ${p.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{p.is_active?'进行中':'已停止'}</button></td><td className="px-4 py-3"><button onClick={()=>deleteItem('promotions',p.id)} className="text-xs text-red-400 hover:text-red-600">删除</button></td></tr>)}</tbody></table>
            {!promotions.length&&<div className="text-center py-10 text-gray-400">暂无活动</div>}
          </div>
        </div>
      )}
      {tab==='coupons'&&(
        <div>
          <div className="flex justify-end mb-4"><button onClick={()=>setShowCouponForm(!showCouponForm)} className="px-4 py-2 bg-black text-white rounded-lg text-sm">+ 新建优惠券</button></div>
          {showCouponForm&&(
            <div className="bg-white rounded-xl border border-gray-100 p-6 mb-5 space-y-4">
              <h3 className="font-semibold">新建优惠券</h3>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelCls}>券码 * (字母数字)</label><input className={inputCls} value={couponForm.code} onChange={e=>setCouponForm(f=>({...f,code:e.target.value.toUpperCase()}))} placeholder="SUMMER20" /></div>
                <div><label className={labelCls}>折扣类型</label><select className={inputCls} value={couponForm.discount_type} onChange={e=>setCouponForm(f=>({...f,discount_type:e.target.value}))}><option value="percentage">百分比 (%)</option><option value="fixed">固定金额 ($)</option></select></div>
                <div><label className={labelCls}>{couponForm.discount_type==='percentage'?'折扣比例 (%)':'减免金额 ($)'}</label><input type="number" className={inputCls} value={couponForm.discount_value} onChange={e=>setCouponForm(f=>({...f,discount_value:e.target.value}))} placeholder="10" /></div>
                <div><label className={labelCls}>最低消费 ($)</label><input type="number" className={inputCls} value={couponForm.min_purchase} onChange={e=>setCouponForm(f=>({...f,min_purchase:e.target.value}))} /></div>
                <div><label className={labelCls}>最大使用次数（空=不限）</label><input type="number" className={inputCls} value={couponForm.max_uses} onChange={e=>setCouponForm(f=>({...f,max_uses:e.target.value}))} /></div>
                <div><label className={labelCls}>描述</label><input className={inputCls} value={couponForm.description} onChange={e=>setCouponForm(f=>({...f,description:e.target.value}))} /></div>
                <div><label className={labelCls}>开始日期</label><input type="date" className={inputCls} value={couponForm.start_date} onChange={e=>setCouponForm(f=>({...f,start_date:e.target.value}))} /></div>
                <div><label className={labelCls}>结束日期</label><input type="date" className={inputCls} value={couponForm.end_date} onChange={e=>setCouponForm(f=>({...f,end_date:e.target.value}))} /></div>
              </div>
              {couponError&&<p className="text-sm text-red-500">{couponError}</p>}
              <div className="flex gap-3"><button onClick={()=>setShowCouponForm(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">取消</button><button onClick={saveCoupon} disabled={loading||!couponForm.code||!couponForm.discount_value} className="px-4 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50">{loading?'保存中...':'保存'}</button></div>
            </div>
          )}
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-100"><tr>{['券码','折扣','最低消费','使用/上限','有效期','状态','操作'].map(h=><th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-gray-50">{coupons.map(c=><tr key={c.id} className="hover:bg-gray-50/50"><td className="px-4 py-3 font-mono text-sm font-medium">{c.code}</td><td className="px-4 py-3 text-sm">{c.discount_type==='percentage'?`${c.discount_value}% off`:`-$${c.discount_value}`}</td><td className="px-4 py-3 text-sm text-gray-500">${c.min_purchase}</td><td className="px-4 py-3 text-sm text-gray-500">{c.used_count}{c.max_uses?`/${c.max_uses}`:'/∞'}</td><td className="px-4 py-3 text-xs text-gray-400">{c.end_date?c.end_date.slice(0,10):'永久'}</td><td className="px-4 py-3"><button onClick={()=>toggleActive('coupons',c.id,c.is_active)} className={`text-xs px-2 py-0.5 rounded-full ${c.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{c.is_active?'有效':'已停用'}</button></td><td className="px-4 py-3"><button onClick={()=>deleteItem('coupons',c.id)} className="text-xs text-red-400 hover:text-red-600">删除</button></td></tr>)}</tbody></table>
            {!coupons.length&&<div className="text-center py-10 text-gray-400">暂无优惠券</div>}
          </div>
        </div>
      )}
    </div>
  )
}
