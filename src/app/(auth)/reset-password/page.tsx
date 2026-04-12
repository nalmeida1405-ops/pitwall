'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const supabase = createClient()

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
    })
    setDone(true)
    setLoading(false)
  }

  return (
    <div style={{ width: '100%', maxWidth: 400 }}>
      <div className="card" style={{ padding: 32 }}>
        {done ? (
          <>
            <div style={{ fontSize: 36, marginBottom: 16 }}>✉️</div>
            <h2 style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>Check your email</h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              If an account exists for {email}, you&apos;ll receive a reset link shortly.
            </p>
            <Link href="/login" style={{ display: 'block', marginTop: 20, fontSize: 14, color: 'var(--red)' }}>
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 4 }}>Reset password</h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28 }}>
              Enter your email and we&apos;ll send you a reset link.
            </p>
            <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                style={{
                  width: '100%', padding: '10px 14px', fontSize: 14,
                  background: 'var(--bg-subtle)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none',
                }}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  background: 'var(--red)', color: '#fff', fontSize: 14, fontWeight: 500,
                  padding: 11, borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
                }}
              >
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
            <Link href="/login" style={{ display: 'block', marginTop: 20, fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
              Back to sign in
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
