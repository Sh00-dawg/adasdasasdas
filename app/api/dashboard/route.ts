import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function GET(req: NextRequest) {
  // Verify auth via Supabase session cookie
  const cookieStore = cookies()
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get: (name) => cookieStore.get(name)?.value,
    },
  })

  const { data: { user } } = await supabaseUser.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Revenue & orders
  const { data: orders } = await supabaseAdmin
    .from('orders')
    .select('id, customer_name, customer_email, product_name, amount_cents, status, created_at')
    .eq('status', 'paid')
    .order('created_at', { ascending: false })
    .limit(50)

  const totalRevenue = orders?.reduce((sum, o) => sum + o.amount_cents, 0) ?? 0

  // Page views per product
  const { data: viewRows } = await supabaseAdmin
    .from('page_views')
    .select('product_slug')

  const viewsByProduct: Record<string, number> = {}
  viewRows?.forEach(r => {
    viewsByProduct[r.product_slug] = (viewsByProduct[r.product_slug] ?? 0) + 1
  })
  const totalViews = viewRows?.length ?? 0

  // Abandoned checkouts
  const { data: abandoned } = await supabaseAdmin
    .from('abandoned_checkouts')
    .select('product_name, step')
    .order('created_at', { ascending: false })

  // Group abandoned by product+step
  const abandonedMap: Record<string, { product: string; step: string; count: number }> = {}
  abandoned?.forEach(a => {
    const key = `${a.product_name}||${a.step}`
    if (!abandonedMap[key]) abandonedMap[key] = { product: a.product_name, step: a.step, count: 0 }
    abandonedMap[key].count++
  })
  const abandonedGroups = Object.values(abandonedMap).sort((a, b) => b.count - a.count)

  // Reviews
  const { data: reviews } = await supabaseAdmin
    .from('reviews')
    .select('customer_name, product_id, rating, body, created_at, products(name)')
    .order('created_at', { ascending: false })
    .limit(20)

  // Revenue by product
  const revenueByProduct: Record<string, number> = {}
  orders?.forEach(o => {
    revenueByProduct[o.product_name] = (revenueByProduct[o.product_name] ?? 0) + o.amount_cents
  })

  return NextResponse.json({
    totalRevenue,
    totalOrders: orders?.length ?? 0,
    totalViews,
    totalAbandoned: abandoned?.length ?? 0,
    orders: orders ?? [],
    viewsByProduct,
    abandonedGroups,
    reviews: reviews ?? [],
    revenueByProduct,
  })
}
