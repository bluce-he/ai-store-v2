'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingBag, Search, Menu, X, ChevronDown } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import type { NavCategory } from '@/types'
export default function Navbar({ storeName, logoUrl }: { storeName?: string | null; logoUrl?: string | null }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [navItems, setNavItems] = useState<NavCategory[]>([])
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const { getCount, toggleCart } = useCartStore()
  const count = getCount()
  const displayName = storeName?.trim() || 'LUXE'
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    setMounted(true)
  }, [])
  useEffect(() => { setMobileOpen(false) }, [pathname])
  useEffect(() => {
    const supabase = createClient()
    supabase.from('nav_categories').select('*, product_groups(*), children:nav_categories!parent_id(*)').is('parent_id', null).eq('is_active', true).order('sort_order').then(({ data }) => { if (data) setNavItems(data as NavCategory[]) })
  }, [])
  const getHref = (item: NavCategory) => {
    if (item.link) return item.link
    if (item.product_group_id) return `/products?group=${item.product_group_id}`
    return `/products?nav=${item.slug}`
  }
  return (
    <>
      <header className={cn('fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white', scrolled ? 'shadow-sm border-b border-gray-100' : '')}>
        <div className="bg-black text-white text-xs text-center py-2 tracking-widest font-light">FREE SHIPPING ON ORDERS OVER $150</div>
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <button className="lg:hidden p-1" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={22} /> : <Menu size={22} />}</button>
          <Link href="/" className="flex items-center gap-2 shrink-0">
            {logoUrl && <img src={logoUrl} alt={displayName} className="h-9 w-auto object-contain object-left" />}
            <span className="font-display text-2xl font-bold tracking-[0.15em]">{displayName}</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-8">
            <Link href="/" className={cn('text-sm tracking-widest font-light transition-colors', pathname === '/' ? 'text-black' : 'text-gray-500 hover:text-black')}>Home</Link>
            {navItems.map(item => (
              <div key={item.id} className="relative" onMouseEnter={() => item.children?.length ? setOpenDropdown(item.id) : undefined} onMouseLeave={() => setOpenDropdown(null)}>
                <Link href={getHref(item)} className="flex items-center gap-1 text-sm tracking-widest font-light text-gray-500 hover:text-black transition-colors">
                  {item.name}{item.children && item.children.length > 0 && <ChevronDown size={14} />}
                </Link>
                {item.children && item.children.length > 0 && openDropdown === item.id && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-100 shadow-lg rounded-md py-2 min-w-[160px] z-50">
                    {(item.children as NavCategory[]).map(child => (
                      <Link key={child.id} href={getHref(child)} className="block px-4 py-2 text-sm text-gray-600 hover:text-black hover:bg-gray-50 transition-colors">{child.name}</Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link href="/products" className="text-sm tracking-widest font-light text-gray-500 hover:text-black transition-colors">All Products</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/products?search=true" className="p-1.5 text-gray-500 hover:text-black transition-colors"><Search size={20} /></Link>
            <button onClick={toggleCart} className="p-1.5 relative text-black">
              <ShoppingBag size={20} />
              {mounted && count > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] font-medium w-4 h-4 rounded-full flex items-center justify-center">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </button>
          </div>
        </div>
        <div className={cn('lg:hidden overflow-hidden transition-all duration-300 border-t border-gray-100 bg-white', mobileOpen ? 'max-h-screen' : 'max-h-0')}>
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-1">
            <Link href="/" className="py-3 text-sm tracking-widest border-b border-gray-50">Home</Link>
            {navItems.map(item => (
              <div key={item.id}>
                <Link href={getHref(item)} className="py-3 text-sm tracking-widest text-gray-600 border-b border-gray-50 block">{item.name}</Link>
                {(item.children as NavCategory[])?.map(child => (<Link key={child.id} href={getHref(child)} className="py-2 pl-4 text-sm text-gray-400 border-b border-gray-50 block">{child.name}</Link>))}
              </div>
            ))}
            <Link href="/products" className="py-3 text-sm tracking-widest text-gray-600">All Products</Link>
          </nav>
        </div>
      </header>
    </>
  )
}
