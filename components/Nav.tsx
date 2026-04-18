'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Nav() {
  const path = usePathname()
  const isDash = path?.startsWith('/dashboard') || path === '/login'

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-nyx-border bg-nyx-bg/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-1">
          <span className="text-xl font-semibold text-nyx-purple tracking-tight">nyx</span>
          <span className="text-xl font-light text-nyx-muted">.software</span>
        </Link>

        <div className="flex items-center gap-3">
          {!isDash && (
            <Link
              href="/login"
              className="text-sm text-nyx-muted hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              Dev login
            </Link>
          )}
          {isDash && (
            <Link
              href="/"
              className="text-sm text-nyx-muted hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              ← Store
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
