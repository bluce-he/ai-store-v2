'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Package, ShoppingCart, Truck, BarChart2, Tag, Palette, LogOut, Star, ChevronRight, CreditCard, Phone, Mail } from 'lucide-react'
const NAV = [
  { href:'/admin', label:'仪表盘', icon:LayoutDashboard, exact:true },
  { href:'/admin/products', label:'商品管理', icon:Package },
  { href:'/admin/orders', label:'订单管理', icon:ShoppingCart },
  { href:'/admin/shipping', label:'发货管理', icon:Truck },
  { href:'/admin/analytics', label:'数据分析', icon:BarChart2 },
  { href:'/admin/promotions', label:'活动促销', icon:Tag },
  { href:'/admin/reviews', label:'评价管理', icon:Star },
  { href:'/admin/decoration', label:'装修页面', icon:Palette },
  { href:'/admin/payments', label:'支付管理', icon:CreditCard },
  { href:'/admin/sales', label:'销量管理', icon:BarChart2 },
  { href:'/admin/contacts', label:'联系方式管理', icon:Phone },
]
export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const logout = async () => { const supabase = createClient(); await supabase.auth.signOut(); router.push('/admin/login') }
  return (
    <aside className="w-56 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="font-bold text-lg tracking-wider">LUXE</h1>
        <p className="text-xs text-gray-400 mt-0.5">管理后台</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(item => {
          const active = item.exact ? pathname===item.href : pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href} className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all', active ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-black')}>
              <item.icon size={16} />
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRight size={14} className="opacity-60" />}
            </Link>
          )
        })}
      </nav>
      <div className="px-3 py-4 border-t border-gray-100">
        <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 transition-all w-full">
          <LogOut size={16} /><span>退出登录</span>
        </button>
      </div>
    </aside>
  )
}
