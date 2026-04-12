'use client'

import type { IncidentTimelineChart, PitStopSummaryChart } from '@/types'
import { formatDate } from '@/lib/utils'

interface IncidentTimelineProps {
  data: IncidentTimelineChart
}

const INCIDENT_COLORS: Record<string, string> = {
  SAFETY_CAR: '#E8302B',
  VIRTUAL_SAFETY_CAR: '#F5C842',
  RED_FLAG: '#E8302B',
  YELLOW_FLAG: '#F5C842',
  GREEN_FLAG: '#4CAF50',
  DRS_ENABLED: '#2196F3',
  DRS_DISABLED: '#9E9E9E',
}

const INCIDENT_ICONS: Record<string, string> = {
  SAFETY_CAR: '🚗',
  VIRTUAL_SAFETY_CAR: '⚠️',
  RED_FLAG: '🚩',
  YELLOW_FLAG: '🟡',
  GREEN_FLAG: '🟢',
}

export function IncidentTimeline({ data }: IncidentTimelineProps) {
  if (!data.events.length) {
    return (
      <div
        style={{
          padding: '20px',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: 14,
          background: 'var(--bg-subtle)',
          borderRadius: 'var(--radius-sm)',
        }}
      >
        No notable incidents in this race
      </div>
    )
  }

  return (
    <div>
      <div style={{ position: 'relative' }}>
        {/* Vertical line */}
        <div
          style={{
            position: 'absolute',
            left: 16,
            top: 0,
            bottom: 0,
            width: 1,
            background: 'var(--border)',
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {data.events.map((event, idx) => {
            const color = INCIDENT_COLORS[event.category] ?? '#888'
            const icon = INCIDENT_ICONS[event.category] ?? '📋'
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: 16,
                  paddingLeft: 40,
                  paddingBottom: 20,
                  position: 'relative',
                }}
              >
                {/* Dot */}
                <div
                  style={{
                    position: 'absolute',
                    left: 8,
                    top: 3,
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 8,
                    color: '#fff',
                    zIndex: 1,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: color,
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                      }}
                    >
                      {event.category.replace(/_/g, ' ')}
                    </span>
                    {event.lapApprox > 0 && (
                      <span
                        style={{
                          fontSize: 11,
                          color: 'var(--text-muted)',
                          background: 'var(--bg-subtle)',
                          padding: '1px 6px',
                          borderRadius: 3,
                          border: '1px solid var(--border)',
                        }}
                      >
                        Lap {event.lapApprox}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                    {event.message}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {data.caption && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>
          {data.caption}
        </p>
      )}
    </div>
  )
}

interface PitStopSummaryProps {
  data: PitStopSummaryChart
}

export function PitStopSummary({ data }: PitStopSummaryProps) {
  if (!data.rows.length) return null

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Driver', 'Team', 'Stop', 'Lap', 'Duration'].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: 0.5,
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.flatMap((row) =>
              row.stops.map((stop, stopIdx) => (
                <tr
                  key={`${row.driverNumber}-${stopIdx}`}
                  style={{ borderBottom: '1px solid var(--border)' }}
                >
                  <td style={{ padding: '9px 12px', fontWeight: 500, color: 'var(--text-primary)' }}>
                    {row.nameAcronym}
                  </td>
                  <td style={{ padding: '9px 12px', color: 'var(--text-secondary)' }}>
                    {row.teamName}
                  </td>
                  <td style={{ padding: '9px 12px', color: 'var(--text-muted)' }}>
                    Stop {stop.lapNumber}
                  </td>
                  <td style={{ padding: '9px 12px', color: 'var(--text-secondary)' }}>
                    {stop.lapNumber}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      fontWeight: 500,
                      color: stop.stopDuration < 2.5 ? '#229971' : 'var(--text-primary)',
                    }}
                  >
                    {stop.stopDuration.toFixed(1)}s
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {data.caption && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8, fontStyle: 'italic' }}>
          {data.caption}
        </p>
      )}
    </div>
  )
}
