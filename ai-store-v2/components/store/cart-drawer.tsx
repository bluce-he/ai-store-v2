'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { cn, formatPrice } from '@/lib/utils'
export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getSubtotal } = useCartStore()
  useEffect(() => { document.body.style.overflow = isOpen ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [isOpen])
  useEffect(() => { const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') closeCart() }; window.addEventListener('keydown', fn); return () => window.removeEventListener('keydown', fn) }, [closeCart])
  return (
    <>
      <div className={cn('fixed inset-0 bg-black/50 z-40 transition-opacity duration-300', isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none')} onClick={closeCart} />
      <div className={cn('fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300', isOpen ? 'translate-x-0' : 'translate-x-full')}>
        <div className="flex items-center justify-between px-6 py-5 border-b">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} />
            <h2 className="font-display text-lg font-semibold">Shopping Bag</h2>
            {items.length > 0 && <span className="bg-black text-white text-xs px-2 py-0.5 rounded-full">{items.reduce((s,i) => s+i.quantity, 0)}</span>}
          </div>
          <button onClick={closeCart} className="p-1.5 text-gray-400 hover:text-black transition-colors"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6">
              <ShoppingBag size={40} className="text-gray-200" />
              <p className="font-display text-lg">Your bag is empty</p>
              <button onClick={closeCart} className="text-sm underline underline-offset-4 text-gray-400">Continue Shopping</button>
            </div>
          ) : (
            <ul className="divide-y">
              {items.map(item => (
                <li key={`${item.product_id}__${item.selected_size}__${item.selected_color}`} className="flex gap-4 px-6 py-5">
                  <div className="relative w-20 h-24 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                    {item.product.images?.[0] && <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" sizes="80px" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.product.slug}`} onClick={closeCart} className="font-medium text-sm hover:text-[#C9A96E] transition-colors line-clamp-2">{item.product.name}</Link>
                    <div className="flex gap-3 mt-1 text-xs text-gray-400">
                      {item.selected_size && <span>Size: {item.selected_size}</span>}
                      {item.selected_color && <span>Color: {item.selected_color}</span>}
                    </div>
                    <p className="text-sm font-semibold mt-1">{formatPrice(item.product.price)}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border rounded">
                        <button onClick={() => updateQuantity(item.product_id, item.quantity-1, item.selected_size, item.selected_color)} className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-black"><Minus size={12} /></button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product_id, item.quantity+1, item.selected_size, item.selected_color)} className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-black"><Plus size={12} /></button>
                      </div>
                      <button onClick={() => removeItem(item.product_id, item.selected_size, item.selected_color)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t px-6 py-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">Subtotal</span>
              <span className="font-semibold text-lg">{formatPrice(getSubtotal())}</span>
            </div>
            <p className="text-xs text-gray-400">Shipping calculated at checkout</p>
            <Link href="/checkout" onClick={closeCart} className="block w-full bg-black text-white text-center py-3.5 text-sm font-medium tracking-widest hover:bg-gray-900 transition-colors rounded">CHECKOUT</Link>
            <button onClick={closeCart} className="block w-full text-center text-sm text-gray-400 hover:text-black transition-colors underline underline-offset-4">Continue Shopping</button>
          </div>
        )}
      </div>
    </>
  )
}
