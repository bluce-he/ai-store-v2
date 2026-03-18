'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { NavCategory, Banner, HomepageSection, ProductGroup, StoreSettings, Product } from '@/types'
const STORE_BUCKET = 'product-images'
export default function DecorationClient({ storeSettings, navItems, banners, sections, groups, products }: { storeSettings: StoreSettings | null; navItems:NavCategory[]; banners:Banner[]; sections:HomepageSection[]; groups:ProductGroup[]; products: Product[] }) {
  const [tab, setTab] = useState<'store'|'nav'|'banner'|'sections'>('store')
  return (
    <div className="space-y-5">
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit flex-wrap">
        {[['store','店铺信息'],['nav','导航栏'],['banner','Banner'],['sections','商品展示']].map(([key,label])=>(
          <button key={key} onClick={()=>setTab(key as any)} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab===key?'bg-white shadow-sm text-black':'text-gray-500 hover:text-black'}`}>{label}</button>
        ))}
      </div>
      {tab==='store'&&<StoreEditor initial={storeSettings} />}
      {tab==='nav'&&<NavEditor navItems={navItems} groups={groups} />}
      {tab==='banner'&&<BannerEditor banners={banners} />}
      {tab==='sections'&&<SectionsEditor sections={sections} groups={groups} products={products} />}
    </div>
  )
}
function StoreEditor({ initial }: { initial: StoreSettings | null }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [storeName, setStoreName] = useState(initial?.store_name ?? '')
  const [logoUrl, setLogoUrl] = useState(initial?.logo_url ?? '')
  const save = async () => {
    setLoading(true); setError('')
    const supabase = createClient()
    const { error: e } = await supabase.from('store_settings').upsert({ id: 'default', store_name: storeName || null, logo_url: logoUrl || null, updated_at: new Date().toISOString() }, { onConflict: 'id' })
    setLoading(false)
    if (e) { setError(e.message); return }
    router.refresh()
  }
  const onLogoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type)) { setError('请选择 JPG/PNG/WebP 图片'); e.target.value = ''; return }
    setUploading(true); setError('')
    const supabase = createClient()
    const ext = file.name.match(/\.(jpe?g|png|webp)$/i)?.[1] || 'jpg'
    const path = `store/logo.${ext}`
    const { error: err } = await supabase.storage.from(STORE_BUCKET).upload(path, file, { contentType: file.type, upsert: true })
    if (err) { setError(err.message); setUploading(false); e.target.value = ''; return }
    const { data: { publicUrl } } = supabase.storage.from(STORE_BUCKET).getPublicUrl(path)
    setLogoUrl(publicUrl)
    setUploading(false)
    e.target.value = ''
  }
  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black"
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">店铺名称与 Logo 将显示在前台导航栏上方/左侧</p>
      <div className="bg-white rounded-xl border border-gray-100 p-6 max-w-xl space-y-4">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">店铺名称</label>
          <input className={inputCls} value={storeName} onChange={e=>setStoreName(e.target.value)} placeholder="如：LUXE" />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">店铺 Logo</label>
          <div className="flex items-center gap-4">
            {logoUrl && <img src={logoUrl} alt="Logo" className="h-14 w-auto object-contain rounded border border-gray-100" />}
            <label className="cursor-pointer">
              <span className="inline-block px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">{uploading ? '上传中...' : (logoUrl ? '更换 Logo' : '上传 Logo')}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onLogoSelect} disabled={uploading} />
            </label>
          </div>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button onClick={save} disabled={loading} className="px-4 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50">{loading ? '保存中...' : '保存'}</button>
      </div>
    </div>
  )
}
function NavEditor({ navItems, groups }: { navItems:NavCategory[]; groups:ProductGroup[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [navError, setNavError] = useState('')
  const [form, setForm] = useState({ name:'', slug:'', parent_id:'', product_group_id:'', link:'', sort_order:'0' })
  const save = async () => {
    setLoading(true); setNavError('')
    const supabase = createClient()
    const { error } = await supabase.from('nav_categories').insert({ name:form.name, slug:form.slug||form.name.toLowerCase().replace(/\s+/g,'-'), parent_id:form.parent_id||null, product_group_id:form.product_group_id||null, link:form.link||null, sort_order:parseInt(form.sort_order), is_active:true })
    setLoading(false)
    if (error) { setNavError(error.message); return }
    setShowForm(false); setForm({name:'',slug:'',parent_id:'',product_group_id:'',link:'',sort_order:'0'}); router.refresh()
  }
  const deleteNav = async (id:string) => { if(!confirm('删除该导航项？')) return; const supabase=createClient(); await supabase.from('nav_categories').delete().eq('id',id); router.refresh() }
  const toggleNav = async (id:string, active:boolean) => { const supabase=createClient(); await supabase.from('nav_categories').update({is_active:!active}).eq('id',id); router.refresh() }
  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black"
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><p className="text-sm text-gray-500">管理前端导航栏，支持二级分类</p><button onClick={()=>setShowForm(!showForm)} className="px-4 py-2 bg-black text-white rounded-lg text-sm">+ 新建导航项</button></div>
      {showForm&&(
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h3 className="font-semibold">新建导航项</h3>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">名称 *</label><input className={inputCls} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="如：Women" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Slug（留空自动生成）</label><input className={inputCls} value={form.slug} onChange={e=>setForm(f=>({...f,slug:e.target.value}))} placeholder="women" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">父级（二级类目时选）</label><select className={inputCls} value={form.parent_id} onChange={e=>setForm(f=>({...f,parent_id:e.target.value}))}><option value="">— 一级类目 —</option>{navItems.map(n=><option key={n.id} value={n.id}>{n.name}</option>)}</select></div>
            <div><label className="text-xs text-gray-500 mb-1 block">关联商品组</label><select className={inputCls} value={form.product_group_id} onChange={e=>setForm(f=>({...f,product_group_id:e.target.value}))}><option value="">— 不关联 —</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
            <div><label className="text-xs text-gray-500 mb-1 block">自定义链接（可选）</label><input className={inputCls} value={form.link} onChange={e=>setForm(f=>({...f,link:e.target.value}))} placeholder="/products?sale=true" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">排序</label><input type="number" className={inputCls} value={form.sort_order} onChange={e=>setForm(f=>({...f,sort_order:e.target.value}))} /></div>
          </div>
          {navError&&<p className="text-sm text-red-500">{navError}</p>}
          <div className="flex gap-3"><button onClick={()=>setShowForm(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">取消</button><button onClick={save} disabled={loading||!form.name} className="px-4 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50">{loading?'保存中...':'保存'}</button></div>
        </div>
      )}
      <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
        {navItems.map(item=>(
          <div key={item.id}>
            <div className="flex items-center justify-between px-5 py-3.5">
              <div className="flex items-center gap-3"><span className="font-medium text-sm">{item.name}</span>{(item.children as any[])?.length>0&&<span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">{(item.children as any[]).length} 子类目</span>}</div>
              <div className="flex items-center gap-2"><button onClick={()=>toggleNav(item.id,item.is_active)} className={`text-xs px-2 py-0.5 rounded-full ${item.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{item.is_active?'显示':'隐藏'}</button><button onClick={()=>deleteNav(item.id)} className="text-xs text-red-400 hover:text-red-600 px-2 py-1 hover:bg-red-50 rounded">删除</button></div>
            </div>
            {(item.children as any[])?.map((child:NavCategory)=>(
              <div key={child.id} className="flex items-center justify-between pl-10 pr-5 py-2.5 bg-gray-50/50">
                <span className="text-sm text-gray-500">↳ {child.name}</span>
                <div className="flex items-center gap-2"><button onClick={()=>toggleNav(child.id,child.is_active)} className={`text-xs px-2 py-0.5 rounded-full ${child.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{child.is_active?'显示':'隐藏'}</button><button onClick={()=>deleteNav(child.id)} className="text-xs text-red-400 hover:text-red-600">删除</button></div>
              </div>
            ))}
          </div>
        ))}
        {!navItems.length&&<div className="text-center py-10 text-gray-400">暂无导航项</div>}
      </div>
    </div>
  )
}
function BannerEditor({ banners }: { banners:Banner[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ title:'', subtitle:'', image:'', link:'', button_text:'', sort_order:'0' })
  const save = async () => {
    setLoading(true); setError('')
    const supabase = createClient()
    const { error: e } = await supabase.from('banners').insert({
      title: form.title,
      subtitle: form.subtitle || null,
      image: form.image,
      link: form.link || null,
      button_text: form.button_text || null,
      is_active: true,
      sort_order: parseInt(form.sort_order),
      position: 'hero',
    })
    setLoading(false)
    if (e) {
      setError(e.message)
      return
    }
    setShowForm(false)
    setForm({title:'',subtitle:'',image:'',link:'',button_text:'',sort_order:'0'})
    router.refresh()
  }
  const onImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!/^image\/(jpeg|png)$/i.test(file.type)) {
      setError('请上传 JPG 或 PNG 图片')
      e.target.value = ''
      return
    }
    setUploading(true)
    setError('')
    const supabase = createClient()
    const ext = file.name.match(/\.(jpe?g|png)$/i)?.[1] || 'jpg'
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const path = `banners/${fileName}`
    const { error: err } = await supabase.storage.from(STORE_BUCKET).upload(path, file, { contentType: file.type })
    if (err) {
      setError(err.message)
      setUploading(false)
      e.target.value = ''
      return
    }
    const { data: { publicUrl } } = supabase.storage.from(STORE_BUCKET).getPublicUrl(path)
    setForm(f => ({ ...f, image: publicUrl }))
    setUploading(false)
    e.target.value = ''
  }
  const toggleBanner = async (id:string, active:boolean) => { const supabase=createClient(); await supabase.from('banners').update({is_active:!active}).eq('id',id); router.refresh() }
  const deleteBanner = async (id:string) => { if(!confirm('删除该Banner？')) return; const supabase=createClient(); await supabase.from('banners').delete().eq('id',id); router.refresh() }
  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black"
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><p className="text-sm text-gray-500">管理首页Banner轮播图</p><button onClick={()=>setShowForm(!showForm)} className="px-4 py-2 bg-black text-white rounded-lg text-sm">+ 新建Banner</button></div>
      {showForm&&(
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h3 className="font-semibold">新建Banner</h3>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">标题 *</label><input className={inputCls} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="New Season Arrivals" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">副标题</label><input className={inputCls} value={form.subtitle} onChange={e=>setForm(f=>({...f,subtitle:e.target.value}))} placeholder="Spring / Summer 2025" /></div>
            <div className="col-span-2">
              <label className="text-xs text-gray-500 mb-1 block">Banner 图片（JPG / PNG） *</label>
              <div className="flex items-center gap-4">
                {form.image && (
                  <img
                    src={form.image}
                    alt="preview"
                    className="w-40 h-24 object-cover rounded-lg border border-gray-100"
                  />
                )}
                <label className="cursor-pointer">
                  <span className="inline-block px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
                    {uploading ? '上传中...' : (form.image ? '更换图片' : '上传图片')}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={onImageSelect}
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>
            <div><label className="text-xs text-gray-500 mb-1 block">按钮文字</label><input className={inputCls} value={form.button_text} onChange={e=>setForm(f=>({...f,button_text:e.target.value}))} placeholder="SHOP NOW" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">跳转链接</label><input className={inputCls} value={form.link} onChange={e=>setForm(f=>({...f,link:e.target.value}))} placeholder="/products" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">排序</label><input type="number" className={inputCls} value={form.sort_order} onChange={e=>setForm(f=>({...f,sort_order:e.target.value}))} /></div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-3">
            <button onClick={()=>setShowForm(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">取消</button>
            <button onClick={save} disabled={loading||!form.title||!form.image} className="px-4 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50">
              {loading?'保存中...':'保存'}
            </button>
          </div>
        </div>
      )}
      <div className="grid gap-3">
        {banners.map(banner=>(
          <div key={banner.id} className="bg-white rounded-xl border border-gray-100 flex overflow-hidden">
            <div className="w-32 h-20 flex-shrink-0"><img src={banner.image} alt={banner.title} className="w-full h-full object-cover" /></div>
            <div className="flex-1 p-4 flex items-center justify-between">
              <div><p className="font-medium text-sm">{banner.title}</p>{banner.subtitle&&<p className="text-xs text-gray-400">{banner.subtitle}</p>}{banner.link&&<p className="text-xs text-blue-500">→ {banner.link}</p>}</div>
              <div className="flex items-center gap-2 flex-shrink-0"><button onClick={()=>toggleBanner(banner.id,banner.is_active)} className={`text-xs px-2 py-0.5 rounded-full ${banner.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{banner.is_active?'显示':'隐藏'}</button><button onClick={()=>deleteBanner(banner.id)} className="text-xs text-red-400 hover:text-red-600">删除</button></div>
            </div>
          </div>
        ))}
        {!banners.length&&<div className="text-center py-10 text-gray-400 bg-white rounded-xl border border-gray-100">暂无Banner</div>}
      </div>
    </div>
  )
}
function SectionsEditor({ sections, groups, products }: { sections:HomepageSection[]; groups:ProductGroup[]; products: Product[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ title:'', subtitle:'', sort_order:'0' })
  const [addingProduct, setAddingProduct] = useState<Record<string,string>>({})
  const [pickerFor, setPickerFor] = useState<string | null>(null)
  const [pickerSelected, setPickerSelected] = useState<Record<string, boolean>>({})
  const saveSection = async () => {
    setLoading(true); const supabase = createClient()
    await supabase.from('homepage_sections').insert({title:form.title,subtitle:form.subtitle||null,sort_order:parseInt(form.sort_order),is_active:true})
    setLoading(false); setShowForm(false); setForm({title:'',subtitle:'',sort_order:'0'}); router.refresh()
  }
  const removeProductFromSection = async (id:string) => {
    const supabase = createClient()
    await supabase.from('homepage_section_products').delete().eq('id', id)
    router.refresh()
  }
  const removeGroupFromSection = async (id:string) => { const supabase=createClient(); await supabase.from('homepage_section_groups').delete().eq('id',id); router.refresh() }
  const toggleSection = async (id:string, active:boolean) => { const supabase=createClient(); await supabase.from('homepage_sections').update({is_active:!active}).eq('id',id); router.refresh() }
  const deleteSection = async (id:string) => { if(!confirm('删除该展示区块？')) return; const supabase=createClient(); await supabase.from('homepage_sections').delete().eq('id',id); router.refresh() }
  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black"

  const openPicker = (section:any) => {
    const linkedProducts = section.homepage_section_products || []
    const map: Record<string, boolean> = {}
    linkedProducts.forEach((p:any) => { if (p.product_id) map[p.product_id] = true })
    setPickerSelected(map)
    setPickerFor(section.id)
  }

  const togglePickerItem = (productId: string) => {
    setPickerSelected(prev => ({ ...prev, [productId]: !prev[productId] }))
  }

  const savePicker = async () => {
    if (!pickerFor) return
    const section = (sections as any[]).find(s => s.id === pickerFor)
    const current = (section?.homepage_section_products || []) as any[]
    const currentIds = new Set(current.map(p => p.product_id))
    const selectedIds = Object.entries(pickerSelected)
      .filter(([, checked]) => checked)
      .map(([id]) => id)

    const toInsert = selectedIds
      .filter(id => !currentIds.has(id))
      .map(id => ({ section_id: pickerFor, product_id: id, sort_order: 99 }))

    const toDelete = Array.from(currentIds).filter(id => !selectedIds.includes(id))

    const supabase = createClient()
    if (toInsert.length) {
      await supabase.from('homepage_section_products').insert(toInsert)
    }
    if (toDelete.length) {
      await supabase.from('homepage_section_products')
        .delete()
        .eq('section_id', pickerFor)
        .in('product_id', toDelete)
    }
    setPickerFor(null)
    setPickerSelected({})
    router.refresh()
  }

  const closePicker = () => {
    setPickerFor(null)
    setPickerSelected({})
  }
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><p className="text-sm text-gray-500">配置首页商品展示区块，每个区块可关联多个商品组</p><button onClick={()=>setShowForm(!showForm)} className="px-4 py-2 bg-black text-white rounded-lg text-sm">+ 新建区块</button></div>
      {showForm&&(
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h3 className="font-semibold">新建展示区块</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2"><label className="text-xs text-gray-500 mb-1 block">区块标题 *</label><input className={inputCls} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="Featured Collection" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">副标题（小标签）</label><input className={inputCls} value={form.subtitle} onChange={e=>setForm(f=>({...f,subtitle:e.target.value}))} placeholder="Handpicked for you" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">排序</label><input type="number" className={inputCls} value={form.sort_order} onChange={e=>setForm(f=>({...f,sort_order:e.target.value}))} /></div>
          </div>
          <div className="flex gap-3"><button onClick={()=>setShowForm(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">取消</button><button onClick={saveSection} disabled={loading||!form.title} className="px-4 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50">{loading?'保存中...':'保存'}</button></div>
        </div>
      )}
      <div className="space-y-3">
        {(sections as any[]).map((section:any)=>{
          const linkedProducts = section.homepage_section_products||[]
          return (
            <div key={section.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <div><p className="font-medium">{section.title}</p>{section.subtitle&&<p className="text-xs text-gray-400">{section.subtitle}</p>}</div>
                <div className="flex items-center gap-2"><button onClick={()=>toggleSection(section.id,section.is_active)} className={`text-xs px-2 py-0.5 rounded-full ${section.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{section.is_active?'显示':'隐藏'}</button><button onClick={()=>deleteSection(section.id)} className="text-xs text-red-400 hover:text-red-600 px-2 py-1 hover:bg-red-50 rounded">删除</button></div>
              </div>
              <div className="p-4 space-y-3">
                {linkedProducts.length>0&&(
                  <div className="flex flex-wrap gap-3">
                    {linkedProducts.map((p:any)=>(
                      <div key={p.id} className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-lg px-2 py-1">
                        <div className="w-[40px] h-[40px] rounded overflow-hidden bg-gray-100 flex-shrink-0">
                          {p.products?.images?.[0] && (
                            <img src={p.products.images[0]} alt={p.products?.name || ''} className="w-full h-full object-cover" />
                          )}
                        </div>
                        <span className="text-xs max-w-[140px] line-clamp-2">{p.products?.name||'未找到商品'}</span>
                        <button onClick={()=>removeProductFromSection(p.id)} className="text-gray-400 hover:text-red-500 ml-1 text-xs">×</button>
                      </div>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => openPicker(section)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  选择商品
                </button>
              </div>
            </div>
          )
        })}
        {!sections.length&&<div className="text-center py-10 text-gray-400 bg-white rounded-xl border border-gray-100">暂无展示区块</div>}
      </div>

      {pickerFor && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-5xl w-full max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
              <h3 className="font-semibold text-sm">选择商品</h3>
              <button onClick={closePicker} className="text-gray-400 hover:text-black text-lg">×</button>
            </div>
            <div className="p-4 overflow-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePickerItem(p.id)}
                  className={`border rounded-lg overflow-hidden text-left group ${
                    pickerSelected[p.id] ? 'border-black' : 'border-gray-200'
                  }`}
                >
                  <div className="aspect-[3/4] bg-gray-100 relative overflow-hidden">
                    {p.images?.[0] && (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    )}
                  </div>
                  <div className="px-3 py-2">
                    <p className="text-xs font-medium line-clamp-2 mb-1">{p.name}</p>
                    <p className="text-xs text-gray-400">点击 {pickerSelected[p.id] ? '取消选择' : '选中'}</p>
                  </div>
                </button>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={closePicker} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">
                取消
              </button>
              <button onClick={savePicker} className="px-4 py-2 bg-black text-white rounded-lg text-sm">
                保存选择
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
