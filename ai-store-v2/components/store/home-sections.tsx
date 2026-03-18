import Link from 'next/link'
import Image from 'next/image'
import { formatPrice, getDiscountPct } from '@/lib/utils'
import type { HomepageSection } from '@/types'
import AddToCartBtn from './add-to-cart-btn'
export default function HomeSections({ sections }: { sections: HomepageSection[] }) {
  return (
    <div className="container mx-auto px-4 py-16 space-y-20">
      {sections.map(section => {
      const fromGroups = section.homepage_section_groups?.flatMap(g => g.product_groups?.product_group_items?.map(i => i.products).filter(Boolean) || []) || []
      const fromDirect = (section as any).homepage_section_products?.map((p:any)=>p.products).filter(Boolean) || []
      const all = [...fromGroups, ...fromDirect] as any[]
      const seen = new Set<string>()
      const products = all.filter(p => {
        if (!p?.id) return false
        if (seen.has(p.id)) return false
        seen.add(p.id)
        return true
      })
        if (products.length === 0) return null
        return (
          <section key={section.id}>
            <div className="flex items-end justify-between mb-8">
              <div>
                {section.subtitle && <p className="text-xs tracking-[0.3em] text-gray-400 uppercase mb-1">{section.subtitle}</p>}
                <h2 className="font-display text-3xl md:text-4xl">{section.title}</h2>
              </div>
              <Link href="/products" className="text-sm text-gray-400 hover:text-black transition-colors underline underline-offset-4 hidden sm:block">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((product: any) => {
                const discount = getDiscountPct(product.original_price, product.price)
                return (
                  <div key={product.id} className="group">
                    <Link href={`/products/${product.slug}`}>
                      <div className="relative overflow-hidden aspect-[3/4] bg-gray-100 rounded-lg mb-3">
                        {product.images?.[0] && (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="(max-width:768px)50vw,25vw"
                          />
                        )}
                        {discount > 0 && (
                          <span className="absolute top-2 left-2 bg-black text-white text-[10px] px-2 py-0.5 tracking-wider">
                            -{discount}%
                          </span>
                        )}
                      </div>
                    </Link>
                    <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                      <AddToCartBtn product={product} />
                    </div>
                    <Link href={`/products/${product.slug}`}>
                      <p className="font-medium text-sm hover:text-[#C9A96E] transition-colors line-clamp-2 mb-1">{product.name}</p>
                    </Link>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{formatPrice(product.price)}</span>
                      {product.original_price && <span className="text-gray-400 text-sm line-through">{formatPrice(product.original_price)}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
