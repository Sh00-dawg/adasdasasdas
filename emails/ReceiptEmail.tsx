import * as React from 'react'

interface Props {
  customerName: string
  customerEmail: string
  productName: string
  licenseKey: string
  orderId: string
  amountCents: number
}

export function ReceiptEmail({ customerName, customerEmail, productName, licenseKey, orderId, amountCents }: Props) {
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <html>
      <head />
      <body style={{ fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', background: '#0a0a0a', color: '#f0f0f0', margin: 0, padding: 0 }}>
        <table width="100%" cellPadding={0} cellSpacing={0} style={{ background: '#0a0a0a', padding: '48px 24px' }}>
          <tr>
            <td align="center">
              <table width="560" cellPadding={0} cellSpacing={0} style={{ background: '#111', borderRadius: 16, border: '1px solid #222' }}>
                <tr>
                  <td style={{ padding: '32px 40px 24px', borderBottom: '1px solid #222' }}>
                    <span style={{ fontSize: 22, fontWeight: 600, color: '#c8b4ff' }}>nyx</span>
                    <span style={{ fontSize: 22, fontWeight: 300, color: '#555' }}>.software</span>
                    <span style={{ float: 'right', fontSize: 13, color: '#555', lineHeight: '28px' }}>Receipt</span>
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '28px 40px' }}>
                    <table width="100%" cellPadding={0} cellSpacing={0} style={{ marginBottom: 28 }}>
                      <tr>
                        <td style={{ fontSize: 13, color: '#666', paddingBottom: 6 }}>Billed to</td>
                        <td style={{ fontSize: 13, color: '#666', paddingBottom: 6, textAlign: 'right' }}>Date</td>
                      </tr>
                      <tr>
                        <td style={{ fontSize: 15, color: '#f0f0f0' }}>{customerName}<br /><span style={{ fontSize: 13, color: '#666' }}>{customerEmail}</span></td>
                        <td style={{ fontSize: 15, color: '#f0f0f0', textAlign: 'right', verticalAlign: 'top' }}>{date}</td>
                      </tr>
                    </table>

                    <table width="100%" cellPadding={0} cellSpacing={0} style={{ borderTop: '1px solid #222', borderBottom: '1px solid #222', marginBottom: 24 }}>
                      <tr>
                        <td style={{ padding: '14px 0', fontSize: 14, color: '#f0f0f0' }}>{productName}<br /><span style={{ fontSize: 12, color: '#555' }}>Lifetime license — {licenseKey}</span></td>
                        <td style={{ padding: '14px 0', fontSize: 14, color: '#f0f0f0', textAlign: 'right', fontWeight: 500 }}>${(amountCents / 100).toFixed(2)}</td>
                      </tr>
                      <tr style={{ background: '#161616' }}>
                        <td style={{ padding: '12px 0', fontSize: 14, color: '#888', fontWeight: 600 }}>Total paid</td>
                        <td style={{ padding: '12px 0', fontSize: 16, color: '#c8b4ff', textAlign: 'right', fontWeight: 600 }}>${(amountCents / 100).toFixed(2)} USD</td>
                      </tr>
                    </table>

                    <p style={{ fontSize: 12, color: '#444', margin: 0 }}>
                      Order #{orderId.slice(0, 8).toUpperCase()} · This is your official receipt. No VAT applies for digital goods in your region.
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
