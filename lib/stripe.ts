import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
  typescript: true,
})

/** Generate a random license key  e.g.  NYX-XXXX-XXXX-XXXX-XXXX */
export function generateLicenseKey(): string {
  const seg = () => Math.random().toString(36).toUpperCase().slice(2, 6).padEnd(4, '0')
  return `NYX-${seg()}-${seg()}-${seg()}-${seg()}`
}
