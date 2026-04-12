import Link from 'next/link'

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-page)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        textAlign: 'center',
      }}
    >
      <span
        className="font-display"
        style={{ fontSize: 18, color: 'var(--red)', letterSpacing: 2, marginBottom: 32 }}
      >
        PITWALL
      </span>
      <div
        className="font-display"
        style={{ fontSize: 96, color: 'var(--border)', lineHeight: 1, marginBottom: 16 }}
      >
        404
      </div>
      <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 8 }}>
        Page not found
      </h1>
      <p style={{ fontSize: 15, color: 'var(--text-muted)', marginBottom: 32, maxWidth: 360 }}>
        This page doesn&apos;t exist or the content has moved. Check the URL or head back.
      </p>
      <Link
        href="/"
        style={{
          background: 'var(--red)',
          color: '#fff',
          fontSize: 14,
          fontWeight: 500,
          padding: '11px 24px',
          borderRadius: 'var(--radius-sm)',
          textDecoration: 'none',
        }}
      >
        Back to Pitwall
      </Link>
    </div>
  )
}
