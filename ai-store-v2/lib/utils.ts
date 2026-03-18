import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }
export function formatPrice(price: number, currency = 'USD') { return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 2 }).format(price) }
export function formatDateCN(dateString: string) {
  const date = new Date(dateString)
  // 固定使用同一时区，避免服务端与浏览器本地时区不同导致 Hydration 不一致
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}
export function formatDate(dateString: string) { return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) }
export function generateOrderNumber() { const ts = Date.now().toString(36).toUpperCase(); const rand = Math.random().toString(36).substring(2, 5).toUpperCase(); return `LX-${ts}-${rand}` }
export function getDiscountPct(original: number, current: number) { if (!original || original <= current) return 0; return Math.round(((original - current) / original) * 100) }
export function slugify(text: string) { return text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-').trim() }
