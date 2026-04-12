import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCircuit } from '@/lib/circuits/data'
import { countryFlagEmoji } from '@/lib/utils'
import { createClient } from '@/lib/supabase/server'

export async function generateMetadata({ params }: { params: Promise<{ circuitSlug: string }> }) {
  const { circuitSlug } = await params
  const circuit = getCircuit(circuitSlug)
  return { title: circuit ? `${circuit.shortName} — Circuit Guide` : 'Circuit' }
}

export default async function CircuitDetailPage({ params }: { params: Promise<{ circuitSlug: string }> }) {
  const { circuitSlug } = await params
  const circuit = getCircuit(circuitSlug)
  if (!circuit) notFound()

  const supabase = await createClient()
  // Find reports from this circuit
  const { data: reports } = await supabase
    .from('race_reports')
    .select('id, headline, share_slug, generated_at, meetings(grand_prix_name, country_code, season_year)')
    .eq('status', 'ready')
    .order('generated_at', { ascending: false })
    .limit(5)

  const circuitReports = reports?.filter((r: any) =>
    r.meetings?.country_code === circuit.countryCode
  ) ?? []

  const cornerTypeColor: Record<string, string> = {
    hairpin: 'var(--red)',
    chicane: '#0093CC',
    fast: '#229971',
    medium: '#FF8000',
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link href="/circuits" style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none' }}>← All circuits</Link>
      </div>

      {/* Header */}
      <div className="card" style={{ padding: '28px 28px 24px', marginBottom: 20, borderLeft: '4px solid var(--red)' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>{countryFlagEmoji(circuit.countryCode)}</div>
        <h1 style={{ fontSize: 26, fontWeight: 500, marginBottom: 4 }}>{circuit.name}</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          {circuit.city}, {circuit.country} · {circuit.grandPrixName} · First race: {circuit.firstGrandPrix}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Stats grid */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 16 }}>Circuit statistics</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { label: 'Lap length', value: `${circuit.lapLength} km` },
                { label: 'Race laps', value: circuit.laps },
                { label: 'Corners', value: circuit.corners },
                { label: 'DRS zones', value: circuit.drsZones },
                { label: 'Longest straight', value: `${circuit.longestStraight} m` },
                { label: 'Altitude', value: `${circuit.altitude} m` },
              ].map((s) => (
                <div key={s.label} style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 500 }}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Lap record */}
          <div className="card" style={{ padding: 20, borderLeft: '3px solid var(--gold, #c9961a)' }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>
              🏆 Race lap record
            </div>
            <div style={{ display: 'flex', gap: 20, alignItems: 'baseline' }}>
              <div style={{ fontSize: 32, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{circuit.lapRecord.time}</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{circuit.lapRecord.driver}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{circuit.lapRecord.year}</div>
              </div>
            </div>
          </div>

          {/* Circuit characteristics */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 14 }}>Characteristics</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {circuit.characteristics.map((c) => (
                <span key={c} style={{ fontSize: 13, background: 'var(--red-subtle)', color: 'var(--red)', border: '1px solid rgba(232,48,43,0.2)', padding: '4px 12px', borderRadius: 4, fontWeight: 500 }}>
                  {c}
                </span>
              ))}
            </div>
          </div>

          {/* Strategic notes */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 12 }}>Strategy notes</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.75 }}>
              {circuit.strategicNotes}
            </p>
          </div>

          {/* Key corners */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 14 }}>Key corners</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {circuit.keyCorners.map((corner) => (
                <div key={corner.name} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderLeft: `3px solid ${cornerTypeColor[corner.type]}`, borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{corner.name}</span>
                      <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, color: cornerTypeColor[corner.type], background: `${cornerTypeColor[corner.type]}18`, padding: '2px 6px', borderRadius: 3 }}>
                        {corner.type}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.55 }}>{corner.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Race reports */}
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>
              Race reports here
            </h3>
            {circuitReports.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {circuitReports.map((r: any) => (
                  <Link key={r.id} href={`/reports/${r.share_slug}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit', padding: '10px 12px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontSize: 10, color: 'var(--red)', fontWeight: 600, marginBottom: 4 }}>{r.meetings?.season_year}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.35 }}>{r.headline}</div>
                  </Link>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Reports appear here after races at this circuit.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
