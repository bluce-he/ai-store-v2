import Link from 'next/link'
export default function Footer() {
  return (
    <footer className="bg-black text-white mt-20">
      <div className="container mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-[0.2em] text-[#C9A96E] mb-4">LUXE</h2>
          <p className="text-gray-400 text-sm leading-relaxed font-light">Premium fashion curated for the modern wardrobe. Timeless pieces, exceptional quality.</p>
        </div>
        <div>
          <h3 className="text-xs font-medium tracking-[0.2em] uppercase text-[#C9A96E] mb-5">Shop</h3>
          <ul className="space-y-3">
            {[['All Products','/products'],['New Arrivals','/products?new=true'],['Sale','/products?sale=true']].map(([label,href]) => (
              <li key={href}><Link href={href} className="text-gray-400 hover:text-white text-sm font-light transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-medium tracking-[0.2em] uppercase text-[#C9A96E] mb-5">Help</h3>
          <ul className="space-y-3">
            {[['Shipping Info','/pages/shipping'],['Returns','/pages/returns'],['Contact Us','/pages/contact']].map(([label,href]) => (
              <li key={href}><Link href={href} className="text-gray-400 hover:text-white text-sm font-light transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <p className="text-gray-500 text-xs">© {new Date().getFullYear()} LUXE Fashion. All rights reserved.</p>
          <p className="text-gray-500 text-xs">Secure payments via PayPal</p>
        </div>
      </div>
    </footer>
  )
}
