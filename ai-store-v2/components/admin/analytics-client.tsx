'use client'
import { useState } from 'react'
import { formatPrice } from '@/lib/utils'
type Period = 'day'|'week'|'month'
interface Stats { visitors:number; orders:number; revenue:number }
export default function AnalyticsClient({ stats, topProducts, topRegions }: { stats:Record<Period,Stats>; topProducts:Array<{name:string;count:number}>; topRegions:Array<[string,number]> }) {
  const [period, setPeriod] = useState<Period>('week')
  const current = stats[period]
  const LABEL: Record<Period,string> = { day:'今日', week:'本周', month:'本月' }
  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(['day','week','month'] as Period[]).map(p=>(
          <button key={p} onClick={()=>setPeriod(p)} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${period===p?'bg-black text-white':'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>{LABEL[p]}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[{label:`${LABEL[period]}访客`,value:current.visitors.toLocaleString(),unit:'人次',icon:'👥',bg:'bg-blue-50',color:'text-blue-600'},{label:`${LABEL[period]}订单`,value:current.orders.toLocaleString(),unit:'单',icon:'📦',bg:'bg-green-50',color:'text-green-600'},{label:`${LABEL[period]}成交额`,value:formatPrice(current.revenue),unit:'',icon:'💰',bg:'bg-purple-50',color:'text-purple-600'}].map(card=>(
          <div key={card.label} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${card.bg} mb-3`}><span className="text-lg">{card.icon}</span></div>
            <p className="text-xs text-gray-400 mb-1">{card.label}</p>
            <p className="text-2xl font-bold">{card.value}<span className="text-sm font-normal text-gray-400 ml-1">{card.unit}</span></p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-semibold mb-4">商品访问量 TOP 10（近30天）</h2>
          {topProducts.length?(
            <div className="space-y-3">{topProducts.map((p,i)=>(
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-5 text-right">{i+1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between mb-1"><span className="text-sm font-medium truncate">{p.name}</span><span className="text-sm text-gray-500 ml-2 flex-shrink-0">{p.count}</span></div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-blue-500 h-1.5 rounded-full" style={{width:`${Math.round((p.count/topProducts[0].count)*100)}%`}} /></div>
                </div>
              </div>
            ))}</div>
          ):<p className="text-sm text-gray-400 text-center py-6">暂无数据</p>}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-semibold mb-4">访客地区分布 TOP 10（近30天）</h2>
          {topRegions.length?(
            <div className="space-y-3">{topRegions.map(([region,count],i)=>(
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-5 text-right">{i+1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between mb-1"><span className="text-sm font-medium truncate">{region}</span><span className="text-sm text-gray-500 ml-2 flex-shrink-0">{count}</span></div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-green-500 h-1.5 rounded-full" style={{width:`${Math.round((count/topRegions[0][1])*100)}%`}} /></div>
                </div>
              </div>
            ))}</div>
          ):<p className="text-sm text-gray-400 text-center py-6">暂无地区数据</p>}
        </div>
      </div>
    </div>
  )
}
