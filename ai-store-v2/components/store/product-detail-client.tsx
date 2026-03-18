'use client'
import { useState } from 'react'
import { useCartStore } from '@/store/cart'
import type { Product } from '@/types'
import { cn } from '@/lib/utils'
export default function ProductDetailClient({ product }: { product: Product }) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [added, setAdded] = useState(false)
  const { addItem } = useCartStore()
  const handleAdd = () => {
    if (product.sizes?.length && !selectedSize) { alert('Please select a size'); return }
    if (product.colors?.length && !selectedColor) { alert('Please select a color'); return }
    addItem(product, 1, selectedSize, selectedColor)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }
  return (
    <div className="space-y-5">
      {product.colors?.length > 0 && (
        <div>
          <p className="text-sm font-medium mb-2">Color: <span className="font-normal text-gray-500">{selectedColor || 'Select'}</span></p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map(color => (
              <button key={color} onClick={() => setSelectedColor(color)} className={cn('px-4 py-2 text-sm border rounded transition-colors', selectedColor===color ? 'border-black bg-black text-white' : 'border-gray-200 hover:border-black')}>{color}</button>
            ))}
          </div>
        </div>
      )}
      {product.sizes?.length > 0 && (
        <div>
          <p className="text-sm font-medium mb-2">Size: <span className="font-normal text-gray-500">{selectedSize || 'Select'}</span></p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map(size => (
              <button key={size} onClick={() => setSelectedSize(size)} className={cn('w-12 h-12 text-sm border rounded transition-colors', selectedSize===size ? 'border-black bg-black text-white' : 'border-gray-200 hover:border-black')}>{size}</button>
            ))}
          </div>
        </div>
      )}
      <button onClick={handleAdd} className={cn('w-full py-4 text-sm font-medium tracking-widest transition-all duration-200 rounded', added ? 'bg-green-600 text-white' : 'bg-black text-white hover:bg-gray-900')}>
        {added ? '✓ ADDED TO BAG' : 'ADD TO BAG'}
      </button>
    </div>
  )
}
