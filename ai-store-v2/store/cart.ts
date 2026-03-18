import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem, Product } from '@/types'
interface CartState {
  items: CartItem[]; isOpen: boolean
  addItem: (product: Product, quantity?: number, size?: string | null, color?: string | null) => void
  removeItem: (productId: string, size?: string | null, color?: string | null) => void
  updateQuantity: (productId: string, qty: number, size?: string | null, color?: string | null) => void
  clearCart: () => void; toggleCart: () => void; closeCart: () => void
  getCount: () => number; getSubtotal: () => number
}
const itemKey = (id: string, size?: string | null, color?: string | null) => `${id}__${size || ''}__${color || ''}`
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [], isOpen: false,
      addItem: (product, quantity = 1, size = null, color = null) => {
        const key = itemKey(product.id, size, color)
        set(state => {
          const idx = state.items.findIndex(i => itemKey(i.product_id, i.selected_size, i.selected_color) === key)
          if (idx >= 0) { const items = [...state.items]; items[idx] = { ...items[idx], quantity: items[idx].quantity + quantity }; return { items, isOpen: true } }
          return { items: [...state.items, { product_id: product.id, product, quantity, selected_size: size, selected_color: color }], isOpen: true }
        })
      },
      removeItem: (productId, size = null, color = null) => {
        const key = itemKey(productId, size, color)
        set(state => ({ items: state.items.filter(i => itemKey(i.product_id, i.selected_size, i.selected_color) !== key) }))
      },
      updateQuantity: (productId, qty, size = null, color = null) => {
        if (qty <= 0) { get().removeItem(productId, size, color); return }
        const key = itemKey(productId, size, color)
        set(state => ({ items: state.items.map(i => itemKey(i.product_id, i.selected_size, i.selected_color) === key ? { ...i, quantity: qty } : i) }))
      },
      clearCart: () => set({ items: [] }),
      toggleCart: () => set(s => ({ isOpen: !s.isOpen })),
      closeCart: () => set({ isOpen: false }),
      getCount: () => get().items.reduce((s, i) => s + i.quantity, 0),
      getSubtotal: () => get().items.reduce((s, i) => s + i.product.price * i.quantity, 0),
    }),
    { name: 'cart-store', storage: createJSONStorage(() => localStorage), partialize: s => ({ items: s.items }) }
  )
)
