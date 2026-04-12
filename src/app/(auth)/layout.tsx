import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-page)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <nav
        style={{
          padding: '0 24px',
          height: 56,
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-card)',
        }}
      >
        <Link href="/" style={{ textDecoration: 'none' }}>
          <span
            className="font-display"
            style={{ fontSize: 22, color: 'var(--red)', letterSpacing: 2 }}
          >
            PITWALL
          </span>
        </Link>
      </nav>
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
        }}
      >
        {children}
      </main>
    </div>
  )
}
