import { getTyreColor, getTyreBg, getTeamColor } from '@/lib/utils'
import type { TyreCompound } from '@/types'

interface TyreChipProps {
  compound: TyreCompound | string
  size?: 'sm' | 'md'
  showLabel?: boolean
}

export function TyreChip({ compound, size = 'md', showLabel = true }: TyreChipProps) {
  const c = compound?.toUpperCase() as TyreCompound
  const classMap: Record<string, string> = {
    SOFT: 'tyre-soft',
    MEDIUM: 'tyre-medium',
    HARD: 'tyre-hard',
    INTERMEDIATE: 'tyre-inter',
    WET: 'tyre-wet',
    UNKNOWN: '',
  }
  const label = c === 'INTERMEDIATE' ? 'I' : c === 'UNKNOWN' ? '?' : c[0]

  return (
    <span
      className={classMap[c] ?? ''}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'sm' ? 3 : 5,
        padding: size === 'sm' ? '2px 6px' : '3px 8px',
        borderRadius: 4,
        fontSize: size === 'sm' ? 11 : 12,
        fontWeight: 600,
        letterSpacing: 0.3,
        background: classMap[c] ? undefined : 'var(--bg-subtle)',
        border: classMap[c] ? undefined : '1px solid var(--border)',
        color: classMap[c] ? undefined : 'var(--text-muted)',
      }}
    >
      <span
        style={{
          width: size === 'sm' ? 8 : 10,
          height: size === 'sm' ? 8 : 10,
          borderRadius: '50%',
          background: getTyreColor(c),
          flexShrink: 0,
          border: c === 'HARD' ? '1.5px solid #ccc' : 'none',
        }}
      />
      {showLabel && (c === 'INTERMEDIATE' ? 'Inter' : c === 'UNKNOWN' ? '?' : c.charAt(0) + c.slice(1).toLowerCase())}
    </span>
  )
}

interface TeamBadgeProps {
  teamName: string
  colour?: string
  size?: 'sm' | 'md'
}

export function TeamBadge({ teamName, colour, size = 'md' }: TeamBadgeProps) {
  const color = colour || getTeamColor(teamName)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontSize: size === 'sm' ? 12 : 13,
        color: 'var(--text-secondary)',
      }}
    >
      <span
        style={{
          width: size === 'sm' ? 3 : 4,
          height: size === 'sm' ? 12 : 14,
          borderRadius: 2,
          background: color,
          flexShrink: 0,
        }}
      />
      {teamName}
    </span>
  )
}

interface PositionBadgeProps {
  position: number
  size?: 'sm' | 'md' | 'lg'
}

export function PositionBadge({ position, size = 'md' }: PositionBadgeProps) {
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 20 : 14
  const color =
    position === 1 ? 'var(--gold)' : position === 2 ? 'var(--silver)' : position === 3 ? 'var(--bronze)' : 'var(--text-muted)'

  return (
    <span
      style={{
        fontSize,
        fontWeight: position <= 3 ? 600 : 400,
        color,
        minWidth: 24,
        display: 'inline-block',
      }}
    >
      P{position}
    </span>
  )
}

interface FallbackBadgeProps {}
export function FallbackBadge({}: FallbackBadgeProps) {
  return (
    <span
      title="This report was auto-generated from race data when the AI was unavailable."
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontSize: 11,
        fontWeight: 500,
        color: 'var(--text-muted)',
        background: 'var(--bg-subtle)',
        border: '1px solid var(--border)',
        borderRadius: 4,
        padding: '2px 8px',
        cursor: 'help',
      }}
    >
      ⚡ Auto-generated
    </span>
  )
}
