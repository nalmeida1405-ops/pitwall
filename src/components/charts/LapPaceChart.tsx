'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import type { LapPaceChart } from '@/types'
import { formatLapTime } from '@/lib/utils'

interface LapPaceChartProps {
  data: LapPaceChart
}

const FALLBACK_COLORS = [
  '#E8302B', '#FF8000', '#3671C6', '#27F4D2', '#229971',
  '#0093CC', '#FF1E00', '#6692FF', '#64C4FF', '#52E252',
]

export default function LapPaceComparisonChart({ data }: LapPaceChartProps) {
  if (!data.series.length) return <EmptyChart message="No lap time data available" />

  // Build unified lap-indexed dataset
  const maxLap = Math.max(...data.series.flatMap((s) => s.laps.map((l) => l.lap)))
  const chartData = Array.from({ length: maxLap }, (_, i) => {
    const lap = i + 1
    const point: Record<string, number | null> = { lap }
    for (const series of data.series) {
      const lapData = series.laps.find((l) => l.lap === lap)
      point[series.nameAcronym] = lapData?.time ?? null
    }
    return point
  })

  return (
    <div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 5, right: 5, left: 10, bottom: 5 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
            vertical={false}
          />
          <XAxis
            dataKey="lap"
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
            label={{ value: 'Lap', position: 'insideBottom', offset: -2, fontSize: 11, fill: 'var(--text-muted)' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => formatLapTime(v)}
            domain={['auto', 'auto']}
            width={60}
          />
          <Tooltip
            formatter={(value: number, name: string) => [formatLapTime(value), name]}
            labelFormatter={(lap) => `Lap ${lap}`}
            contentStyle={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              fontSize: 12,
            }}
            labelStyle={{ color: 'var(--text-secondary)', fontWeight: 500 }}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
            iconType="circle"
            iconSize={8}
          />
          {data.series.map((series, idx) => (
            <Line
              key={series.driverNumber}
              type="monotone"
              dataKey={series.nameAcronym}
              stroke={series.teamColour || FALLBACK_COLORS[idx % FALLBACK_COLORS.length]}
              strokeWidth={1.5}
              dot={false}
              connectNulls={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      {data.caption && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8, fontStyle: 'italic' }}>
          {data.caption}
        </p>
      )}
    </div>
  )
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div
      style={{
        height: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-subtle)',
        borderRadius: 'var(--radius-sm)',
        fontSize: 14,
        color: 'var(--text-muted)',
      }}
    >
      {message}
    </div>
  )
}
