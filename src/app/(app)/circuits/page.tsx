import Link from 'next/link'
import { CIRCUITS_2025 } from '@/lib/circuits/data'
import { countryFlagEmoji } from '@/lib/utils'

export const metadata = { title: 'Circuit Guides' }

export default function CircuitsPage() {
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 4 }}>Circuit Guides</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          2025 calendar · {CIRCUITS_2025.length} circuits · Strategy notes, key corners, and circuit characteristics
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {CIRCUITS_2025.map((circuit) => (
          <Link
            key={circuit.slug}
            href={`/circuits/${circuit.slug}`}
            className="card card-interactive"
            style={{ padding: '18px 20px', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--red)', marginBottom: 4 }}>
                  {countryFlagEmoji(circuit.countryCode)} {circuit.country}
                </div>
                <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.3 }}>{circuit.shortName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{circuit.name}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
              {[
                { label: 'Length', value: `${circuit.lapLength} km` },
                { label: 'Laps', value: circuit.laps },
                { label: 'DRS zones', value: circuit.drsZones },
              ].map((stat) => (
                <div key={stat.label}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 }}>{stat.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{stat.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {circuit.characteristics.slice(0, 2).map((c) => (
                <span key={c} style={{ fontSize: 11, color: 'var(--text-secondary)', background: 'var(--bg-subtle)', border: '1px solid var(--border)', padding: '2px 8px', borderRadius: 4 }}>
                  {c}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
