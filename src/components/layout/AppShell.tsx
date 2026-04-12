'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import ThemeToggle from './ThemeToggle'

interface AppShellProps {
  user: { email: string; displayName: string }
  children: React.ReactNode
}

const NAV_ITEMS = [
  { href: '/dashboard',  label: 'Dashboard',  icon: '⊞',   group: 'main' },
  { href: '/standings',  label: 'Standings',  icon: '🏆',  group: 'main' },
  { href: '/calendar',   label: 'Calendar',   icon: '📅',  group: 'main' },
  { href: '/reports',    label: 'Reports',    icon: '📊',  group: 'main' },
  { href: '/season',     label: 'Season',     icon: '📈',  group: 'analysis' },
  { href: '/stats',      label: 'Stats',      icon: '🔢',  group: 'analysis' },
  { href: '/compare',    label: 'Compare',    icon: '⚖️',  group: 'analysis' },
  { href: '/circuits',   label: 'Circuits',   icon: '🗺️',  group: 'analysis' },
  { href: '/drivers',    label: 'Drivers',    icon: '🪖',  group: 'explore' },
  { href: '/teams',      label: 'Teams',      icon: '🏎',  group: 'explore' },
  { href: '/bookmarks',  label: 'Bookmarks',  icon: '🔖',  group: 'explore' },
]

const NAV_GROUPS = [
  { key: 'main',     label: null },
  { key: 'analysis', label: 'Analysis' },
  { key: 'explore',  label: 'Explore' },
]

export default function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const initials = user.displayName
    ? user.displayName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user.email.slice(0, 2).toUpperCase()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-page)' }}>
      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside
        style={{
          width: 220,
          background: 'var(--bg-card)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 40,
          transform: mobileOpen ? 'translateX(0)' : undefined,
        }}
        className="hidden-mobile"
      >
        {/* Logo */}
        <div
          style={{
            padding: '20px 20px 16px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <span
              className="font-display"
              style={{ fontSize: 22, color: 'var(--red)', letterSpacing: 2 }}
            >
              PITWALL
            </span>
          </Link>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            F1 Analysis
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
          {NAV_GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((i) => i.group === group.key)
            return (
              <div key={group.key} style={{ marginBottom: 4 }}>
                {group.label && (
                  <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-muted)', padding: '8px 12px 4px' }}>
                    {group.label}
                  </div>
                )}
                {items.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + '/')
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        textDecoration: 'none',
                        fontSize: 14,
                        fontWeight: active ? 500 : 400,
                        color: active ? 'var(--red)' : 'var(--text-secondary)',
                        background: active ? 'var(--red-subtle)' : 'transparent',
                        marginBottom: 1,
                        transition: 'all 0.1s',
                      }}
                    >
                      <span style={{ fontSize: 15, width: 20, textAlign: 'center' }}>{item.icon}</span>
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            )
          })}
        </nav>

        {/* Bottom user section */}
        <div
          style={{
            padding: '12px 10px',
            borderTop: '1px solid var(--border)',
          }}
        >
          <Link
            href="/settings"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              fontSize: 14,
              color: 'var(--text-secondary)',
              marginBottom: 4,
            }}
          >
            <span style={{ fontSize: 15 }}>⚙️</span>
            Settings
          </Link>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'var(--red)',
                color: '#fff',
                fontSize: 11,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.displayName || 'Fan'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            style={{
              width: '100%',
              padding: '8px 12px',
              fontSize: 13,
              color: 'var(--text-muted)',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Mobile topbar ────────────────────────────────────── */}
      <div
        style={{
          display: 'none',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 52,
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          zIndex: 40,
          padding: '0 16px',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
        className="show-mobile"
      >
        <span className="font-display" style={{ fontSize: 20, color: 'var(--red)', letterSpacing: 2 }}>
          PITWALL
        </span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: 'var(--text-primary)' }}
          >
            ☰
          </button>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────── */}
      <main
        style={{
          flex: 1,
          marginLeft: 220,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
        className="app-main"
      >
        {/* Top bar */}
        <div
          style={{
            height: 52,
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: '0 24px',
            gap: 12,
            flexShrink: 0,
          }}
          className="hidden-mobile"
        >
          <ThemeToggle />
        </div>
        <div style={{ flex: 1, padding: '28px 24px 48px' }} className="app-content">
          {children}
        </div>
      </main>

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
          .app-main { margin-left: 0 !important; padding-top: 52px; }
          .app-content { padding: 16px !important; }
        }
        @media (min-width: 769px) {
          .show-mobile { display: none !important; }
        }
      `}</style>
    </div>
  )
}
