import { Resend } from 'resend'
import { LicenseEmail } from '@/emails/LicenseEmail'
import { ReceiptEmail } from '@/emails/ReceiptEmail'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.RESEND_FROM_EMAIL ?? 'nyx <noreply@example.com>'

export interface OrderEmailData {
  customerName: string
  customerEmail: string
  productName: string
  amountCents: number
  licenseKey: string
  orderId: string
}

export async function sendLicenseEmail(data: OrderEmailData) {
  await resend.emails.send({
    from: FROM,
    to: data.customerEmail,
    subject: `Your ${data.productName} license key — Nyx`,
    react: LicenseEmail(data),
  })
}

export async function sendReceiptEmail(data: OrderEmailData) {
  await resend.emails.send({
    from: FROM,
    to: data.customerEmail,
    subject: `Receipt for ${data.productName} — Nyx`,
    react: ReceiptEmail(data),
  })
}
