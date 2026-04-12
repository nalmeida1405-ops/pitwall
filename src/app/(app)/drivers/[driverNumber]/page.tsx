import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getTeamColor, countryFlagEmoji, formatShortDate } from '@/lib/utils'
import { TeamBadge } from '@/components/ui/badges'

export async function generateMetadata({ params }: { params: Promise<{ driverNumber: string }> }) {
  const { driverNumber } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('drivers')
    .select('full_name')
    .eq('driver_number', parseInt(driverNumber))
    .single()
  return { title: data?.full_name ?? 'Driver' }
}

export default async function DriverDetailPage({
  params,
}: {
  params: Promise<{ driverNumber: string }>
}) {
  const { driverNumber } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: driver, error }, { data: favRow }] = await Promise.all([
    supabase
      .from('drivers')
      .select('*')
      .eq('driver_number', parseInt(driverNumber))
      .single(),
    supabase
      .from('user_favorite_drivers')
      .select('id')
      .eq('user_id', user!.id)
      .eq('driver_number', parseInt(driverNumber))
      .single(),
  ])

  if (error || !driver) notFound()

  const isFav = !!favRow
  const teamColor = getTeamColor(driver.team_name)

  // Find reports mentioning this driver (from report_json turning points/results)
  const { data: reports } = await supabase
    .from('race_reports')
    .select('id, headline, share_slug, generated_at, meetings(grand_prix_name, country_code)')
    .eq('status', 'ready')
    .order('generated_at', { ascending: false })
    .limit(5)

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link href="/drivers" style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none' }}>
          ← All drivers
        </Link>
      </div>

      {/* Header card */}
      <div
        className="card"
        style={{
          padding: '28px 28px 24px',
          marginBottom: 20,
          borderTop: `4px solid ${teamColor}`,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 20,
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: teamColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            fontWeight: 700,
            color: '#fff',
            flexShrink: 0,
          }}
        >
          {driver.name_acronym}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <h1 style={{ fontSize: 24, fontWeight: 500 }}>{driver.full_name}</h1>
            {isFav && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--red)',
                  background: 'var(--red-muted)',
                  padding: '2px 8px',
                  borderRadius: 4,
                  letterSpacing: 0.5,
                }}
              >
                ★ Following
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 14, color: 'var(--text-secondary)' }}>
            <TeamBadge teamName={driver.team_name} />
            <span>#{driver.driver_number}</span>
            {driver.country_code && <span>{countryFlagEmoji(driver.country_code)} {driver.country_code}</span>}
          </div>
        </div>
        <Link
          href="/settings"
          style={{
            fontSize: 13,
            color: 'var(--red)',
            textDecoration: 'none',
            fontWeight: 500,
            flexShrink: 0,
          }}
        >
          {isFav ? 'Manage favourites →' : '+ Follow driver'}
        </Link>
      </div>

      {/* Recent reports */}
      <div className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 15, fontWeight: 500, marginBottom: 16 }}>Recent race reports</h2>
        {reports?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {reports.map((r: any) => (
              <Link
                key={r.id}
                href={`/reports/${r.share_slug}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 14px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  textDecoration: 'none',
                  color: 'inherit',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: 'var(--red)', fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 3 }}>
                    {countryFlagEmoji(r.meetings?.country_code ?? '')} {r.meetings?.grand_prix_name}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{r.headline}</div>
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
                  {r.generated_at ? formatShortDate(r.generated_at) : ''}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            Reports will appear here after races are analysed.
          </p>
        )}
      </div>
    </div>
  )
}
