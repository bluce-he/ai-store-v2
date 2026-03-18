'use client'

import type { Promotion, Coupon } from '@/types'

type Props = {
  promotions: Promotion[]
  coupons: Coupon[]
}

export default function PromoStrip({ promotions, coupons }: Props) {
  const activePromos = promotions.filter(p => p.is_active !== false)
  const activeCoupons = coupons.filter(c => c.is_active !== false)
  if (!activePromos.length && !activeCoupons.length) return null

  return (
    <section className="bg-black text-white py-4 md:py-5">
      <div className="container mx-auto px-4 flex flex-wrap items-center gap-4 text-sm md:text-base">
        <span className="uppercase tracking-[0.25em] text-[11px] md:text-xs text-gray-300">
          OFFERS
        </span>
        <div className="flex-1 flex flex-wrap gap-3">
          {activePromos.map(p => (
            <span
              key={p.id}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 border border-white/20"
            >
              <span className="font-semibold">
                {p.discount_type === 'percentage'
                  ? `${p.discount_value}% OFF`
                  : `-$${p.discount_value}`}
              </span>
              <span className="text-[12px] md:text-sm text-gray-200">{p.name}</span>
            </span>
          ))}
          {activeCoupons.map(c => (
            <span
              key={c.id}
              className="inline-flex items-center gap-2 rounded-full bg-[#C9A96E] px-4 py-1.5 text-black text-xs md:text-sm font-medium"
            >
              <span>Coupon:</span>
              <span className="font-semibold tracking-wide">{c.code}</span>
              <span className="text-black/80">
                {c.discount_type === 'percentage'
                  ? `${c.discount_value}% OFF`
                  : `-$${c.discount_value}`}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

