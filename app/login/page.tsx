'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      toast.error('Invalid credentials.')
    } else {
      router.push('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-nyx-bg flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-2xl font-semibold text-nyx-purple">nyx</span>
          <span className="text-2xl font-light text-nyx-muted">.software</span>
          <p className="text-sm text-nyx-muted mt-3">Developer dashboard login</p>
        </div>

        <div className="bg-nyx-surface border border-nyx-border rounded-2xl p-7">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                required
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 text-sm text-white placeholder-nyx-muted focus:outline-none focus:border-nyx-purple focus:ring-1 focus:ring-nyx-purple/30 transition"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••"
                required
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 text-sm text-white placeholder-nyx-muted focus:outline-none focus:border-nyx-purple focus:ring-1 focus:ring-nyx-purple/30 transition"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-nyx-purple text-nyx-bg font-semibold py-3 rounded-xl text-sm hover:bg-nyx-purple-dim transition-all active:scale-[0.98] disabled:opacity-50 mt-2"
            >
              {loading ? 'Signing in…' : 'Sign in →'}
            </button>
          </form>
          <p className="text-xs text-nyx-muted text-center mt-4">
            Create your admin account in the Supabase dashboard under Authentication → Users
          </p>
        </div>
      </div>
    </div>
  )
}
