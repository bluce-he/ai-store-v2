'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import type { Category } from '@/types'
export default function ProductFilters({ categories }: { categories: Category[] }) {
  const sp = useSearchParams()
  return (
    <aside className="hidden md:block w-48 flex-shrink-0">
      <div className="sticky top-32">
        <h3 className="text-xs font-medium tracking-widest uppercase mb-4">Categories</h3>
        <ul className="space-y-2">
          <li><Link href="/products" className={`text-sm transition-colors ${!sp.get('category') ? 'text-black font-medium' : 'text-gray-400 hover:text-black'}`}>All</Link></li>
          {categories.map(cat => (<li key={cat.id}><Link href={`/products?category=${cat.slug}`} className={`text-sm transition-colors ${sp.get('category')===cat.slug ? 'text-black font-medium' : 'text-gray-400 hover:text-black'}`}>{cat.name}</Link></li>))}
        </ul>
        <div className="mt-8">
          <h3 className="text-xs font-medium tracking-widest uppercase mb-4">Filter</h3>
          <ul className="space-y-2">
            <li><Link href="/products?new=true" className="text-sm text-gray-400 hover:text-black transition-colors">New Arrivals</Link></li>
            <li><Link href="/products?sale=true" className="text-sm text-gray-400 hover:text-black transition-colors">On Sale</Link></li>
          </ul>
        </div>
      </div>
    </aside>
  )
}
