'use client'

import { useState } from 'react'
import Link from 'next/link'
import { formatDate, countryFlagEmoji, getTeamColor } from '@/lib/utils'
import type { ReportJSON, GlossaryTerm } from '@/types'
import { TeamBadge, PositionBadge, FallbackBadge } from '@/components/ui/badges'
import { GlossaryText } from '@/components/glossary/GlossaryTooltip'
import dynamic from 'next/dynamic'
import { IncidentTimeline, PitStopSummary } from '@/components/charts/IncidentAndPit'

const LapPaceComparisonChart = dynamic(() => import('@/components/charts/LapPaceChart'), { ssr: false })
const StintBreakdownViz = dynamic(() => import('@/components/charts/StintBreakdown'), { ssr: false })

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>{title}</h2>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      </div>
      {children}
    </section>
  )
}

interface ReportBodyProps {
  report: any
  reportJSON: ReportJSON
  meeting: any
  glossaryTerms: GlossaryTerm[]
  isBookmarked: boolean
  userId: string | null
  shareUrl: string
}

export default function ReportBody({ report, reportJSON, meeting, glossaryTerms, isBookmarked: initialBookmarked, userId, shareUrl }: ReportBodyProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked)
  const [bookmarkLoading, setBookmarkLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const { hero, podium, narrative, turningPoints, driverOfTheDay, charts, tables } = reportJSON ?? {}

  async function toggleBookmark() {
    if (!userId) return
    setBookmarkLoading(true)
    await fetch(`/api/user/bookmarks/${report.id}`, { method: bookmarked ? 'DELETE' : 'POST' })
    setBookmarked(!bookmarked)
    setBookmarkLoading(false)
  }

  async function copyShareLink() {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      {/* Hero */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 28 }}>{countryFlagEmoji(meeting?.country_code ?? '')}</span>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--red)' }}>
              {meeting?.grand_prix_name} · Round {meeting?.round_number}
            </div>
            {meeting?.start_date && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{meeting.circuit_name} · {formatDate(meeting.start_date)}</div>}
          </div>
          {report?.report_source === 'fallback' && <FallbackBadge />}
        </div>
        <h1 style={{ fontSize: 'clamp(22px, 3.5vw, 34px)', fontWeight: 500, lineHeight: 1.2, color: 'var(--text-primary)', marginBottom: 10, maxWidth: 780 }}>
          {hero?.headline}
        </h1>
        <p style={{ fontSize: 17, color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 680, marginBottom: 20, fontWeight: 300 }}>
          {hero?.subheadline}
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {userId && (
            <button onClick={toggleBookmark} disabled={bookmarkLoading} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13, fontWeight: 500, background: bookmarked ? 'var(--red-muted)' : 'var(--bg-card)', border: `1px solid ${bookmarked ? 'rgba(232,48,43,0.3)' : 'var(--border)'}`, color: bookmarked ? 'var(--red)' : 'var(--text-secondary)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
              {bookmarked ? '🔖 Bookmarked' : '🔖 Bookmark'}
            </button>
          )}
          <button onClick={copyShareLink} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13, fontWeight: 500, background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
            {copied ? '✓ Copied!' : '🔗 Share report'}
          </button>
        </div>
      </div>

      {/* Podium */}
      {(podium?.length ?? 0) > 0 && (
        <Section title="Podium">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {podium!.slice(0, 3).map((p) => (
              <div key={p.position} className="card" style={{ padding: '18px 16px', borderTop: `3px solid ${getTeamColor(p.teamName)}`, textAlign: 'center' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{p.position === 1 ? '🥇' : p.position === 2 ? '🥈' : '🥉'}</div>
                <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{p.driverName}</div>
                <TeamBadge teamName={p.teamName} size="sm" />
                {p.timeOrGap && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>{p.timeOrGap}</div>}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Winner summary */}
      {narrative?.winnerSummary && (
        <Section title="Race winner">
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--text-secondary)' }}>
            <GlossaryText text={narrative.winnerSummary} terms={glossaryTerms} />
          </p>
        </Section>
      )}

      {/* Turning points */}
      {(turningPoints?.length ?? 0) > 0 && (
        <Section title="Key turning points">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {turningPoints!.map((tp, i) => (
              <div key={i} className="card" style={{ padding: '18px 20px', borderLeft: '3px solid var(--red)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--red)', background: 'var(--red-muted)', padding: '2px 8px', borderRadius: 3, letterSpacing: 0.5 }}>
                    Lap {tp.lapStart}{tp.lapEnd !== tp.lapStart ? `–${tp.lapEnd}` : ''}
                  </span>
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 500, marginBottom: 8 }}>{tp.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
                  <GlossaryText text={tp.summary} terms={glossaryTerms} />
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Lap pace chart */}
      {(charts?.lapPaceComparison?.series?.length ?? 0) > 0 && (
        <Section title="Lap pace comparison">
          <LapPaceComparisonChart data={charts!.lapPaceComparison} />
        </Section>
      )}

      {/* Strategy + stints */}
      {narrative?.strategySummary && (
        <Section title="Tyre strategy">
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--text-secondary)', marginBottom: 20 }}>
            <GlossaryText text={narrative.strategySummary} terms={glossaryTerms} />
          </p>
          {(charts?.stintBreakdown?.rows?.length ?? 0) > 0 && <StintBreakdownViz data={charts!.stintBreakdown} />}
        </Section>
      )}

      {/* Pit stops */}
      {(charts?.pitStopSummary?.rows?.length ?? 0) > 0 && (
        <Section title="Pit stop summary"><PitStopSummary data={charts!.pitStopSummary} /></Section>
      )}

      {/* Incidents */}
      <Section title="Race incidents">
        <IncidentTimeline data={charts?.incidentTimeline ?? { events: [] }} />
      </Section>

      {/* Driver of the day */}
      {driverOfTheDay?.driverNumber && (
        <Section title="Driver of the day">
          <div className="card" style={{ padding: '20px 24px', background: 'var(--red-subtle)', borderColor: 'rgba(232,48,43,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: '#fff', flexShrink: 0 }}>⭐</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>{driverOfTheDay.driverName ?? `Driver #${driverOfTheDay.driverNumber}`}</div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 12 }}>
                  <GlossaryText text={driverOfTheDay.reason} terms={glossaryTerms} />
                </p>
                {(driverOfTheDay.evidence?.length ?? 0) > 0 && (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {driverOfTheDay.evidence.map((e, i) => (
                      <li key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                        <span style={{ color: 'var(--red)', flexShrink: 0 }}>→</span>{e}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* What changed the race */}
      {narrative?.whatChangedTheRace && (
        <Section title="What changed this race">
          <div className="card" style={{ padding: '20px 24px', borderLeft: '3px solid var(--text-primary)' }}>
            <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--text-primary)', margin: 0 }}>
              <GlossaryText text={narrative.whatChangedTheRace} terms={glossaryTerms} />
            </p>
          </div>
        </Section>
      )}

      {/* Full results */}
      {(tables?.results?.length ?? 0) > 0 && (
        <Section title="Full race result">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Pos', 'Driver', 'Team', 'Grid', 'Gap', 'Pts'].map((h) => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: h === 'Pts' ? 'right' : 'left', fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tables!.results.map((r) => (
                  <tr key={r.driverNumber} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 12px' }}><PositionBadge position={r.position} size="sm" /></td>
                    <td style={{ padding: '10px 12px', fontWeight: 500 }}>
                      <Link href={`/drivers/${r.driverNumber}`} style={{ textDecoration: 'none', color: 'inherit' }}>{r.driverName}</Link>
                    </td>
                    <td style={{ padding: '10px 12px' }}><TeamBadge teamName={r.teamName} colour={r.teamColour} size="sm" /></td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>P{r.gridPosition}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{r.timeOrGap}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 500 }}>{r.points > 0 ? r.points : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      <div style={{ marginTop: 40, paddingTop: 20, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)' }}>
        {report.generated_at && <span>Generated {formatDate(report.generated_at)} · </span>}
        <span>Pitwall is an unofficial fan project, not affiliated with Formula 1 or the FIA.</span>
      </div>
    </div>
  )
}
