import Link from 'next/link'
import { countryFlagEmoji } from '@/lib/utils'

export default function HomePage() {
  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }}>
      {/* ── Nav ─────────────────────────────────────────────── */}
      <nav
        style={{
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 24px',
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              className="font-display"
              style={{ fontSize: 24, color: 'var(--red)', letterSpacing: 2 }}
            >
              PITWALL
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 500,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                padding: '2px 7px',
                borderRadius: 4,
              }}
            >
              Fan project
            </span>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Link
              href="/login"
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--text-secondary)',
                textDecoration: 'none',
              }}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              style={{
                background: 'var(--red)',
                color: '#fff',
                fontSize: 14,
                fontWeight: 500,
                padding: '8px 18px',
                borderRadius: 'var(--radius-sm)',
                textDecoration: 'none',
              }}
            >
              Sign up free
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────── */}
      <section
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '80px 24px 64px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'var(--red-muted)',
            border: '1px solid rgba(232,48,43,0.2)',
            borderRadius: 20,
            padding: '5px 14px',
            marginBottom: 28,
          }}
        >
          <span
            style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--red)' }}
          />
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--red)' }}>
            2025 Season · AI reports active
          </span>
        </div>

        <h1
          className="font-display"
          style={{
            fontSize: 'clamp(48px, 8vw, 88px)',
            lineHeight: 0.95,
            letterSpacing: 1,
            color: 'var(--text-primary)',
            marginBottom: 24,
            maxWidth: 800,
          }}
        >
          F1 ANALYSIS
          <br />
          BEYOND THE
          <br />
          <span style={{ color: 'var(--red)' }}>CHEQUERED FLAG</span>
        </h1>

        <p
          style={{
            fontSize: 18,
            lineHeight: 1.65,
            color: 'var(--text-secondary)',
            maxWidth: 520,
            marginBottom: 36,
            fontWeight: 300,
          }}
        >
          AI-powered race reports, strategy breakdowns, and standings — written by the
          morning after every Grand Prix.
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link
            href="/signup"
            style={{
              background: 'var(--red)',
              color: '#fff',
              fontSize: 15,
              fontWeight: 500,
              padding: '12px 28px',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
            }}
          >
            Get started — it&apos;s free
          </Link>
          <Link
            href="/reports"
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontSize: 15,
              fontWeight: 500,
              padding: '12px 28px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)',
              textDecoration: 'none',
            }}
          >
            Browse race reports →
          </Link>
        </div>
      </section>

      {/* ── Example report card ──────────────────────────────── */}
      <section
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px 80px',
        }}
      >
        <div
          className="card"
          style={{
            padding: '28px 32px',
            borderLeft: '3px solid var(--red)',
            maxWidth: 680,
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 2,
              textTransform: 'uppercase',
              color: 'var(--red)',
              marginBottom: 12,
            }}
          >
            {countryFlagEmoji('BRA')} Brazilian Grand Prix · AI Race Report
          </div>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 500,
              lineHeight: 1.3,
              color: 'var(--text-primary)',
              marginBottom: 8,
            }}
          >
            Russell controls the critical middle phase to win at Interlagos
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20 }}>
            Clean air, a sharp stop cycle, and stronger late-race pace decided the race.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { pos: '1', name: 'Russell', team: 'Mercedes', colour: '#27F4D2' },
              { pos: '2', name: 'Norris', team: 'McLaren', colour: '#FF8000' },
              { pos: '3', name: 'Verstappen', team: 'Red Bull', colour: '#3671C6' },
            ].map((d) => (
              <div
                key={d.pos}
                style={{
                  flex: 1,
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px 14px',
                  borderTop: `3px solid ${d.colour}`,
                }}
              >
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>
                  P{d.pos}
                </div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{d.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.team}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature blocks ───────────────────────────────────── */}
      <section
        style={{
          background: 'var(--bg-card)',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          padding: '64px 24px',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 32,
          }}
        >
          {[
            {
              icon: '📊',
              title: 'AI Race Reports',
              desc: 'Every Grand Prix gets a structured analysis — podium breakdown, strategy summary, turning points, and driver of the day. Ready by the next morning.',
            },
            {
              icon: '🏆',
              title: 'Live Standings',
              desc: 'Driver and Constructor championships updated after every race. Favourite your drivers and teams to highlight them in standings.',
            },
            {
              icon: '📅',
              title: 'Season Calendar',
              desc: 'Every race weekend at a glance. See session times, results, and whether a report is available yet.',
            },
            {
              icon: '💬',
              title: 'Glossary Tooltips',
              desc: 'Hover any F1 term — undercut, DRS, deg, ERS — to get a plain-English definition. No jargon left unexplained.',
            },
            {
              icon: '⭐',
              title: 'Personalised Dashboard',
              desc: 'Follow your favourite drivers and teams. Your dashboard surfaces the reports and stats that matter to you.',
            },
            {
              icon: '🔗',
              title: 'Share Reports',
              desc: 'Every report has a public link you can share with friends and family — no account needed to read.',
            },
          ].map((f) => (
            <div key={f.title}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
              <div
                style={{ fontSize: 16, fontWeight: 500, marginBottom: 8, color: 'var(--text-primary)' }}
              >
                {f.title}
              </div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                {f.desc}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────── */}
      <section style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2
          className="font-display"
          style={{
            fontSize: 'clamp(32px, 5vw, 56px)',
            color: 'var(--text-primary)',
            marginBottom: 16,
          }}
        >
          READY FOR THE NEXT RACE?
        </h2>
        <p
          style={{
            fontSize: 16,
            color: 'var(--text-secondary)',
            marginBottom: 32,
            maxWidth: 440,
            margin: '0 auto 32px',
          }}
        >
          Sign up free and get personalised F1 analysis every race weekend.
        </p>
        <Link
          href="/signup"
          style={{
            background: 'var(--red)',
            color: '#fff',
            fontSize: 15,
            fontWeight: 500,
            padding: '14px 36px',
            borderRadius: 'var(--radius-sm)',
            textDecoration: 'none',
            display: 'inline-block',
          }}
        >
          Create your free account
        </Link>
      </section>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          padding: '24px',
          textAlign: 'center',
          fontSize: 12,
          color: 'var(--text-muted)',
        }}
      >
        <p>
          Pitwall is an unofficial fan project and is not affiliated with, endorsed by, or
          connected to Formula 1, the FIA, or any F1 team.
        </p>
        <p style={{ marginTop: 4 }}>
          Race data sourced from{' '}
          <a
            href="https://openf1.org"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--red)' }}
          >
            OpenF1
          </a>
          . © {new Date().getFullYear()} Pitwall.
        </p>
      </footer>
    </div>
  )
}
