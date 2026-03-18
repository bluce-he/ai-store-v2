'use client'
import { useCartStore } from '@/store/cart'
import type { Product } from '@/types'
export default function AddToCartBtn({ product }: { product: Product }) {
  const { addItem } = useCartStore()
  return (
    <button onClick={e => { e.preventDefault(); addItem(product) }} className="w-full bg-white text-black text-xs font-medium tracking-wider py-2.5 rounded hover:bg-black hover:text-white transition-colors">
      ADD TO BAG
    </button>
  )
}
