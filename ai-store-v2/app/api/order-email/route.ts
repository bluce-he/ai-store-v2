import nodemailer from 'nodemailer'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      type,
      orderNumber,
      email,
      trackingNumber,
      carrier,
    }: {
      type: 'tracking_updated' | string
      orderNumber?: string
      email?: string
      trackingNumber?: string
      carrier?: string | null
    } = body

    if (!email) {
      return NextResponse.json({ ok: false, message: 'missing email' }, { status: 400 })
    }

    const host = process.env.SMTP_HOST
    const port = Number(process.env.SMTP_PORT || 587)
    const user = process.env.SMTP_USER
    const pass = process.env.SMTP_PASS
    const from = process.env.SMTP_FROM || user

    if (!host || !user || !pass || !from) {
      // 如果还没配置 SMTP，就直接返回成功，避免阻塞你其他功能
      console.warn(
        '[order-email] SMTP env not configured, skip real sending. Expected env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM',
      )
      return NextResponse.json({ ok: true, skipped: true })
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    })

    let subject = '订单通知'
    let text = ''

    if (type === 'tracking_updated') {
      subject = `您的订单 ${orderNumber || ''} 发货单号已更新`
      text = `您好，您的订单 ${
        orderNumber || ''
      } 的最新跟踪单号为：${trackingNumber || '（暂无）'}，物流公司：${
        carrier || '（未填写）'
      }。\n\n如有疑问请联系商家。`
    }

    await transporter.sendMail({
      from,
      to: email,
      subject,
      text,
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('[order-email] send fail', e)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}

