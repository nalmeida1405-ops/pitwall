'use client'

import type { StintBreakdownChart } from '@/types'
import { TyreChip } from '@/components/ui/badges'
import { getTyreColor } from '@/lib/utils'

interface StintBreakdownChartProps {
  data: StintBreakdownChart
}

export default function StintBreakdownViz({ data }: StintBreakdownChartProps) {
  if (!data.rows.length) return null

  const totalLaps = Math.max(
    ...data.rows.flatMap((r) => r.stints.map((s) => s.lapEnd))
  )

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 500 }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 0,
              marginBottom: 4,
              paddingLeft: 60,
            }}
          >
            {Array.from({ length: Math.ceil(totalLaps / 10) }).map((_, i) => (
              <div
                key={i}
                style={{
                  flex: `${10 / totalLaps * 100}%`,
                  fontSize: 10,
                  color: 'var(--text-muted)',
                  textAlign: 'left',
                  paddingLeft: 2,
                }}
              >
                {(i + 1) * 10}
              </div>
            ))}
          </div>

          {data.rows.map((row) => (
            <div
              key={row.driverNumber}
              style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: 6,
                gap: 0,
              }}
            >
              {/* Driver label */}
              <div
                style={{
                  width: 56,
                  fontSize: 12,
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  flexShrink: 0,
                  paddingRight: 8,
                }}
              >
                {row.nameAcronym}
              </div>

              {/* Stint bars */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  height: 24,
                  borderRadius: 4,
                  overflow: 'hidden',
                  gap: 1,
                  background: 'var(--bg-subtle)',
                }}
              >
                {row.stints.map((stint) => {
                  const widthPct = ((stint.lapEnd - stint.lapStart + 1) / totalLaps) * 100
                  const color = getTyreColor(stint.compound)
                  return (
                    <div
                      key={stint.stintNumber}
                      title={`${stint.compound}: Laps ${stint.lapStart}–${stint.lapEnd} (${stint.lapCount} laps)`}
                      style={{
                        width: `${widthPct}%`,
                        background: color,
                        opacity: 0.85,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 10,
                        color: stint.compound === 'MEDIUM' || stint.compound === 'HARD' ? '#333' : '#fff',
                        fontWeight: 600,
                        cursor: 'default',
                        minWidth: 2,
                        transition: 'opacity 0.1s',
                      }}
                    >
                      {widthPct > 8 ? stint.compound[0] : ''}
                    </div>
                  )
                })}
              </div>

              {/* Tyre chips */}
              <div
                style={{
                  display: 'flex',
                  gap: 3,
                  paddingLeft: 8,
                  flexShrink: 0,
                }}
              >
                {row.stints.map((stint) => (
                  <TyreChip key={stint.stintNumber} compound={stint.compound} size="sm" showLabel={false} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
        {['SOFT', 'MEDIUM', 'HARD', 'INTERMEDIATE', 'WET'].map((c) => (
          <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: getTyreColor(c),
                border: c === 'HARD' ? '1px solid #ccc' : 'none',
              }}
            />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {c.charAt(0) + c.slice(1).toLowerCase()}
            </span>
          </div>
        ))}
      </div>

      {data.caption && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8, fontStyle: 'italic' }}>
          {data.caption}
        </p>
      )}
    </div>
  )
}
