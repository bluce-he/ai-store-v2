import Link from 'next/link'
import { formatPrice, getDiscountPct } from '@/lib/utils'
import type { Product } from '@/types'
import AddToCartBtn from './add-to-cart-btn'
export default function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) return (
    <div className="text-center py-20 text-gray-400">
      <p className="text-lg mb-2">No products found</p>
      <Link href="/products" className="text-sm underline underline-offset-4">Clear filters</Link>
    </div>
  )
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
      {products.map(product => {
        const discount = getDiscountPct(product.original_price!, product.price)
        const href = `/products/${product.slug}`
        return (
          <Link key={product.id} href={href} className="group block">
            <div className="relative overflow-hidden aspect-[3/4] bg-gray-100 rounded-lg mb-3">
              {product.images?.[0] && (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}
              {discount > 0 && (
                <span className="absolute top-2 left-2 bg-black text-white text-[10px] px-2 py-0.5 tracking-wider">
                  -{discount}%
                </span>
              )}
              <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <AddToCartBtn product={product} />
              </div>
            </div>
            <p className="font-medium text-sm hover:text-[#C9A96E] transition-colors line-clamp-2 mb-1">
              {product.name}
            </p>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{formatPrice(product.price)}</span>
              {product.original_price && (
                <span className="text-gray-400 text-sm line-through">
                  {formatPrice(product.original_price)}
                </span>
              )}
            </div>
          </Link>
        )
      })}
    </div>
  )
}
