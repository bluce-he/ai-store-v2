'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Banner } from '@/types'
import { cn } from '@/lib/utils'
export default function HeroBanner({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    if (banners.length <= 1) return
    const t = setInterval(() => setCurrent(p => (p+1) % banners.length), 5000)
    return () => clearInterval(t)
  }, [banners.length])
  if (banners.length === 0) return (
    <section className="relative h-[70vh] min-h-[500px] bg-black flex items-center justify-center">
      <div className="text-center text-white px-4">
        <p className="text-xs tracking-[0.4em] text-[#C9A96E] uppercase mb-4">New Season</p>
        <h1 className="font-display text-5xl md:text-7xl font-bold leading-none mb-6">Elevate Your<br/>Wardrobe</h1>
        <Link href="/products" className="inline-block border border-white text-white px-10 py-3.5 text-xs tracking-[0.2em] font-medium hover:bg-white hover:text-black transition-all duration-300">SHOP NOW</Link>
      </div>
    </section>
  )
  return (
    <section className="relative h-[70vh] min-h-[500px] overflow-hidden bg-black">
      {banners.map((banner, i) => (
        <div key={banner.id} className={cn('absolute inset-0 transition-opacity duration-700', i === current ? 'opacity-100' : 'opacity-0 pointer-events-none')}>
          {banner.image && <Image src={banner.image} alt={banner.title} fill className="object-cover" priority={i===0} sizes="100vw" />}
          <div className="absolute inset-0 bg-black/40" />
          <div className="relative h-full flex items-center">
            <div className="container mx-auto px-4">
              <div className="max-w-2xl text-white">
                {banner.subtitle && <p className="text-xs tracking-[0.4em] text-[#C9A96E] uppercase mb-4">{banner.subtitle}</p>}
                <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6">{banner.title}</h1>
                {banner.link && banner.button_text && <Link href={banner.link} className="inline-block border border-white text-white px-10 py-3.5 text-xs tracking-[0.2em] font-medium hover:bg-white hover:text-black transition-all duration-300">{banner.button_text}</Link>}
              </div>
            </div>
          </div>
        </div>
      ))}
      {banners.length > 1 && (
        <>
          <button onClick={() => setCurrent(p => (p-1+banners.length)%banners.length)} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center z-10"><ChevronLeft size={20} /></button>
          <button onClick={() => setCurrent(p => (p+1)%banners.length)} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center z-10"><ChevronRight size={20} /></button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {banners.map((_,i) => <button key={i} onClick={() => setCurrent(i)} className={cn('rounded-full transition-all duration-300', i===current ? 'bg-white w-6 h-1.5' : 'bg-white/50 w-1.5 h-1.5')} />)}
          </div>
        </>
      )}
    </section>
  )
}
