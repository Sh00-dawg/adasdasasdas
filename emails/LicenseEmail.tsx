import * as React from 'react'

interface Props {
  customerName: string
  productName: string
  licenseKey: string
  orderId: string
  amountCents: number
}

export function LicenseEmail({ customerName, productName, licenseKey, orderId, amountCents }: Props) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://yourdomain.com'

  return (
    <html>
      <head />
      <body style={{ fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', background: '#0a0a0a', color: '#f0f0f0', margin: 0, padding: 0 }}>
        <table width="100%" cellPadding={0} cellSpacing={0} style={{ background: '#0a0a0a', padding: '48px 24px' }}>
          <tr>
            <td align="center">
              <table width="560" cellPadding={0} cellSpacing={0} style={{ background: '#111', borderRadius: 16, border: '1px solid #222', overflow: 'hidden' }}>
                {/* Header */}
                <tr>
                  <td style={{ background: '#111', padding: '32px 40px 24px', borderBottom: '1px solid #222' }}>
                    <span style={{ fontSize: 22, fontWeight: 600, color: '#c8b4ff', letterSpacing: '-0.5px' }}>nyx</span>
                    <span style={{ fontSize: 22, fontWeight: 300, color: '#555' }}>.software</span>
                  </td>
                </tr>

                {/* Body */}
                <tr>
                  <td style={{ padding: '32px 40px' }}>
                    <p style={{ fontSize: 24, fontWeight: 500, color: '#f0f0f0', margin: '0 0 8px' }}>
                      You're all set, {customerName.split(' ')[0]}!
                    </p>
                    <p style={{ fontSize: 15, color: '#888', margin: '0 0 32px', lineHeight: 1.6 }}>
                      Thanks for purchasing <strong style={{ color: '#f0f0f0' }}>{productName}</strong>. Here's your license key — keep it safe.
                    </p>

                    {/* License key box */}
                    <div style={{ background: '#1a1a2e', border: '1px solid #c8b4ff44', borderRadius: 10, padding: '20px 24px', textAlign: 'center', marginBottom: 32 }}>
                      <p style={{ fontSize: 11, letterSpacing: 2, color: '#c8b4ff99', margin: '0 0 10px', textTransform: 'uppercase' }}>License key</p>
                      <code style={{ fontSize: 20, fontFamily: 'Monaco,Consolas,monospace', color: '#c8b4ff', letterSpacing: 2 }}>{licenseKey}</code>
                    </div>

                    <p style={{ fontSize: 14, color: '#666', lineHeight: 1.7, margin: '0 0 24px' }}>
                      Activate your license from within the app by going to <strong style={{ color: '#999' }}>Settings → License → Activate</strong> and pasting the key above.
                    </p>

                    <a href={`${appUrl}/success?order=${orderId}`}
                       style={{ display: 'inline-block', background: '#c8b4ff', color: '#0a0a0a', borderRadius: 8, padding: '12px 28px', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
                      View your order →
                    </a>
                  </td>
                </tr>

                {/* Footer */}
                <tr>
                  <td style={{ padding: '20px 40px', borderTop: '1px solid #222' }}>
                    <p style={{ fontSize: 12, color: '#444', margin: 0 }}>
                      Order #{orderId.slice(0, 8).toUpperCase()} · ${(amountCents / 100).toFixed(2)} USD · Lifetime license<br />
                      Questions? Reply to this email or visit <a href={`${appUrl}/support`} style={{ color: '#888' }}>our support page</a>.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  )
}
