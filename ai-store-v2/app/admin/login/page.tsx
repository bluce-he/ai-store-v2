import AdminLoginClient from '@/components/admin/login-client'
import type { Metadata } from 'next'
export const metadata: Metadata = { title: '管理员登录' }
export default function AdminLoginPage() { return <AdminLoginClient /> }
