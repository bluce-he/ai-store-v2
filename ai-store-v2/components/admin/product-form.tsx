'use client'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { slugify } from '@/lib/utils'
import type { Product, Category, ProductGroup } from '@/types'

const MAX_IMAGES = 8
const MAX_PIXEL = 1500
const BUCKET = 'product-images'

function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => { URL.revokeObjectURL(url); resolve({ width: img.naturalWidth, height: img.naturalHeight }) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Invalid image')) }
    img.src = url
  })
}

interface Props { product?: Product; categories: Category[]; groups: ProductGroup[] }
export default function ProductForm({ product, categories, groups }: Props) {
  const router = useRouter()
  const isEdit = !!product
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [images, setImages] = useState<string[]>(product?.images?.length ? product.images : [])
  const [sizes, setSizes] = useState<string[]>(product?.sizes||[])
  const [colors, setColors] = useState<string[]>(product?.colors||[])
  const [sizeInput, setSizeInput] = useState('')
  const [colorInput, setColorInput] = useState('')
  const [form, setForm] = useState({
    name:product?.name||'', slug:product?.slug||'', description:product?.description||'',
    detail_description:product?.detail_description||'', price:product?.price?.toString()||'',
    original_price:product?.original_price?.toString()||'', stock:product?.stock?.toString()||'0',
    sku:product?.sku||'', category_id:product?.category_id||'', group_id:product?.group_id||'',
    is_active:product?.is_active??true, is_featured:product?.is_featured??false,
    sort_order:product?.sort_order?.toString()||'0',
  })
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>) =>
    setForm(f => ({...f, [k]: e.target.type==='checkbox'?(e.target as HTMLInputElement).checked:e.target.value}))
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value
    setForm(f => ({...f, name, slug: isEdit ? f.slug : slugify(name)}))
  }
  const addSize = () => { const s=sizeInput.trim().toUpperCase(); if(s&&!sizes.includes(s)){setSizes([...sizes,s]);setSizeInput('')} }
  const addColor = () => { const c=colorInput.trim(); if(c&&!colors.includes(c)){setColors([...colors,c]);setColorInput('')} }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length) return
    setUploadError('')
    const allowed = ['image/jpeg', 'image/png']
    const toAdd = Math.min(files.length, MAX_IMAGES - images.length)
    if (toAdd <= 0) { setUploadError(`最多上传 ${MAX_IMAGES} 张图片`); e.target.value = ''; return }
    setUploading(true)
    const supabase = createClient()
    for (let i = 0; i < toAdd; i++) {
      const file = files[i]
      if (!allowed.includes(file.type)) { setUploadError('仅支持 JPG、PNG 格式'); continue }
      try {
        const { width, height } = await getImageDimensions(file)
        if (width > MAX_PIXEL || height > MAX_PIXEL) {
          setUploadError(`图片尺寸不能超过 ${MAX_PIXEL}×${MAX_PIXEL} 像素，当前为 ${width}×${height}`)
          continue
        }
        const ext = file.name.match(/\.(jpe?g|png)$/i)?.[1] || 'jpg'
        const path = `products/${product?.id || 'temp'}/${Date.now()}-${i}.${ext}`
        const { data, error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: true })
        if (error) { setUploadError(error.message); continue }
        const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(data.path)
        setImages(prev => [...prev, publicUrl])
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : '图片处理失败')
      }
    }
    setUploading(false)
    e.target.value = ''
  }

  const removeImage = (index: number) => setImages(prev => prev.filter((_, j) => j !== index))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setSubmitError('')
    const supabase = createClient()
    const payload = {
      name:form.name, slug:form.slug, description:form.description||null,
      detail_description:form.detail_description||null, price:parseFloat(form.price),
      original_price:form.original_price?parseFloat(form.original_price):null,
      stock:parseInt(form.stock), sku:form.sku||null,
      category_id:form.category_id||null, group_id:form.group_id||null,
      is_active:form.is_active, is_featured:form.is_featured,
      sort_order:parseInt(form.sort_order), images: images, sizes, colors,
    }
    let productId: string
    if (isEdit) {
      const { error } = await supabase.from('products').update(payload).eq('id', product!.id)
      if (error) { setSubmitError(error.message); setLoading(false); return }
      productId = product!.id
    } else {
      const { data, error } = await supabase.from('products').insert(payload).select('id').single()
      if (error) { setSubmitError(error.message); setLoading(false); return }
      productId = data.id
    }
    // 同步商品分组关联：先移除该商品在所有分组中的记录，若选择了分组则加入该分组
    await supabase.from('product_group_items').delete().eq('product_id', productId)
    if (form.group_id) {
      await supabase.from('product_group_items').insert({ product_id: productId, group_id: form.group_id, sort_order: 0 })
    }
    setLoading(false); router.push('/admin/products'); router.refresh()
  }
  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black"
  const labelCls = "block text-sm font-medium text-gray-700 mb-1.5"
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold">基本信息</h2>
            <div><label className={labelCls}>商品标题 *</label><input className={inputCls} value={form.name} onChange={handleNameChange} required placeholder="输入商品名称" /></div>
            <div><label className={labelCls}>简短描述</label><textarea className={inputCls} value={form.description} onChange={set('description')} rows={3} placeholder="商品简短描述" /></div>
            <div><label className={labelCls}>详情描述</label><textarea className={inputCls} value={form.detail_description} onChange={set('detail_description')} rows={6} placeholder="材质、尺寸、注意事项等..." /></div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold">商品图片</h2>
            <p className="text-xs text-gray-400">支持 JPG、PNG，最多 8 张，单边不超过 1500×1500 像素，第一张为主图</p>
            <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" multiple className="hidden" onChange={handleFileSelect} />
            <div className="flex flex-wrap gap-3">
              {images.map((url, i) => (
                <div key={i} className="relative group w-24 h-24 rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(i)} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs transition-opacity">删除</button>
                </div>
              ))}
              {images.length < MAX_IMAGES && (
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-400 hover:border-black hover:text-black transition-colors disabled:opacity-50">
                  {uploading ? '上传中...' : '+ 上传'}
                </button>
              )}
            </div>
            {uploadError && <p className="text-sm text-red-500">{uploadError}</p>}
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
            <h2 className="font-semibold">尺码 & 颜色</h2>
            <div>
              <label className={labelCls}>尺码</label>
              <div className="flex flex-wrap gap-2 mb-3">{sizes.map(s=><span key={s} className="flex items-center gap-1 bg-gray-100 text-sm px-3 py-1 rounded-full">{s}<button type="button" onClick={()=>setSizes(sizes.filter(x=>x!==s))} className="text-gray-400 hover:text-red-500 ml-1">×</button></span>)}</div>
              <div className="flex gap-2">
                <input className={`${inputCls} flex-1`} value={sizeInput} onChange={e=>setSizeInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addSize()}}} placeholder="输入尺码回车添加，如 XS S M L XL" />
                <button type="button" onClick={addSize} className="px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">添加</button>
              </div>
            </div>
            <div>
              <label className={labelCls}>颜色</label>
              <div className="flex flex-wrap gap-2 mb-3">{colors.map(c=><span key={c} className="flex items-center gap-1 bg-gray-100 text-sm px-3 py-1 rounded-full">{c}<button type="button" onClick={()=>setColors(colors.filter(x=>x!==c))} className="text-gray-400 hover:text-red-500 ml-1">×</button></span>)}</div>
              <div className="flex gap-2">
                <input className={`${inputCls} flex-1`} value={colorInput} onChange={e=>setColorInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addColor()}}} placeholder="输入颜色回车添加，如 Black White Red" />
                <button type="button" onClick={addColor} className="px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">添加</button>
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold">价格 & 库存</h2>
            <div><label className={labelCls}>售价 (USD) *</label><input type="number" step="0.01" min="0" className={inputCls} value={form.price} onChange={set('price')} required placeholder="0.00" /></div>
            <div><label className={labelCls}>原价（划线价）</label><input type="number" step="0.01" min="0" className={inputCls} value={form.original_price} onChange={set('original_price')} placeholder="0.00" /></div>
            <div><label className={labelCls}>库存数量</label><input type="number" min="0" className={inputCls} value={form.stock} onChange={set('stock')} /></div>
            <div><label className={labelCls}>SKU</label><input className={inputCls} value={form.sku} onChange={set('sku')} placeholder="商品编号" /></div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold">分类 & 分组</h2>
            <div><label className={labelCls}>商品分类</label><select className={inputCls} value={form.category_id} onChange={set('category_id')}><option value="">— 不选择 —</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label className={labelCls}>商品分组</label><select className={inputCls} value={form.group_id} onChange={set('group_id')}><option value="">— 不选择 —</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
            <div><label className={labelCls}>排列顺序</label><input type="number" className={inputCls} value={form.sort_order} onChange={set('sort_order')} /></div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-3">
            <h2 className="font-semibold">状态</h2>
            <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={form.is_active} onChange={set('is_active')} className="w-4 h-4 rounded" /><span className="text-sm">上架显示</span></label>
            <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={form.is_featured} onChange={set('is_featured')} className="w-4 h-4 rounded" /><span className="text-sm">设为精选</span></label>
          </div>
          {submitError && <p className="text-sm text-red-500">{submitError}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={()=>router.back()} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50">取消</button>
            <button type="submit" disabled={loading} className="flex-1 bg-black text-white py-2.5 rounded-lg text-sm hover:bg-gray-900 disabled:opacity-50">{loading?'保存中...':isEdit?'保存修改':'创建商品'}</button>
          </div>
        </div>
      </div>
    </form>
  )
}
