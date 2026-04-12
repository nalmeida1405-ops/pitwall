import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatLapTime(seconds: number): string {
  if (!seconds || seconds <= 0) return '–'
  const mins = Math.floor(seconds / 60)
  const secs = (seconds % 60).toFixed(3).padStart(6, '0')
  return mins > 0 ? `${mins}:${secs}` : `${secs}s`
}

export function formatGap(seconds: number): string {
  if (!seconds || seconds <= 0) return '–'
  return `+${seconds.toFixed(3)}s`
}

export function formatDate(dateStr: string, opts?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...opts,
  }).format(new Date(dateStr))
}

export function formatShortDate(dateStr: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(dateStr))
}

export function formatRaceDate(start: string, end: string): string {
  const s = new Date(start)
  const e = new Date(end)
  const startStr = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(s)
  const endStr = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(e)
  return `${startStr} – ${endStr}`
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function countryFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode.length !== 3) return '🏁'
  const iso2Map: Record<string, string> = {
    AUS: 'AU', BHR: 'BH', SAU: 'SA', JPN: 'JP', CHN: 'CN',
    USA: 'US', ITA: 'IT', MCO: 'MC', CAN: 'CA', ESP: 'ES',
    AUT: 'AT', GBR: 'GB', HUN: 'HU', BEL: 'BE', NLD: 'NL',
    AZE: 'AZ', SGP: 'SG', MEX: 'MX', BRA: 'BR', LVA: 'LV',
    UAE: 'AE', QAT: 'QA',
  }
  const iso2 = iso2Map[countryCode.toUpperCase()]
  if (!iso2) return '🏁'
  return iso2
    .toUpperCase()
    .split('')
    .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
    .join('')
}

export function getTeamColor(teamName: string): string {
  const colors: Record<string, string> = {
    'McLaren': '#FF8000',
    'Ferrari': '#E8002D',
    'Red Bull Racing': '#3671C6',
    'Mercedes': '#27F4D2',
    'Aston Martin': '#229971',
    'Alpine': '#0093CC',
    'Haas F1 Team': '#B6BABD',
    'RB': '#6692FF',
    'Williams': '#64C4FF',
    'Kick Sauber': '#52E252',
  }
  return colors[teamName] ?? '#888888'
}

export function getTyreColor(compound: string): string {
  const colors: Record<string, string> = {
    SOFT: '#E8302B',
    MEDIUM: '#F5C842',
    HARD: '#FFFFFF',
    INTERMEDIATE: '#4CAF50',
    WET: '#2196F3',
    UNKNOWN: '#888888',
  }
  return colors[compound?.toUpperCase()] ?? '#888888'
}

export function getTyreBg(compound: string): string {
  const colors: Record<string, string> = {
    SOFT: '#fde8e7',
    MEDIUM: '#fef9e7',
    HARD: '#f5f5f5',
    INTERMEDIATE: '#e8f5e9',
    WET: '#e3f2fd',
    UNKNOWN: '#f5f5f5',
  }
  return colors[compound?.toUpperCase()] ?? '#f5f5f5'
}

export function isRaceComplete(dateEnd: string | null): boolean {
  if (!dateEnd) return false
  return new Date(dateEnd) < new Date()
}

export function isRaceUpcoming(dateStart: string): boolean {
  return new Date(dateStart) > new Date()
}

export function getRaceStatus(dateStart: string, dateEnd: string | null): 'upcoming' | 'live' | 'completed' {
  const now = new Date()
  const start = new Date(dateStart)
  const end = dateEnd ? new Date(dateEnd) : null
  if (start > now) return 'upcoming'
  if (end && end < now) return 'completed'
  return 'live'
}

export function pluralize(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}
