'use client'

import { useState, useRef } from 'react'
import type { GlossaryTerm } from '@/types'

interface GlossaryTooltipProps {
  term: string
  definition?: string
  children: React.ReactNode
}

// Client-side glossary cache
const glossaryCache = new Map<string, GlossaryTerm>()

export default function GlossaryTooltip({ term, definition, children }: GlossaryTooltipProps) {
  const [open, setOpen] = useState(false)
  const [fetchedDef, setFetchedDef] = useState<GlossaryTerm | null>(null)
  const [loading, setLoading] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  async function fetchDefinition(slug: string) {
    if (glossaryCache.has(slug)) {
      setFetchedDef(glossaryCache.get(slug)!)
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/glossary/${encodeURIComponent(slug)}`)
      if (res.ok) {
        const data = await res.json()
        glossaryCache.set(slug, data.term)
        setFetchedDef(data.term)
      }
    } finally {
      setLoading(false)
    }
  }

  function handleMouseEnter() {
    timeoutRef.current = setTimeout(() => {
      setOpen(true)
      if (!definition && !fetchedDef) {
        const slug = term.toLowerCase().replace(/\s+/g, '-')
        fetchDefinition(slug)
      }
    }, 200)
  }

  function handleMouseLeave() {
    clearTimeout(timeoutRef.current)
    setOpen(false)
  }

  const displayDef = definition || fetchedDef?.short_definition

  return (
    <span
      style={{ position: 'relative', display: 'inline' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
    >
      <span className="glossary-term" tabIndex={0}>
        {children}
      </span>

      {open && (
        <span
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--text-primary)',
            color: 'var(--bg-card)',
            fontSize: 12,
            lineHeight: 1.5,
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            width: 240,
            boxShadow: 'var(--shadow-elevated)',
            zIndex: 100,
            pointerEvents: 'none',
            whiteSpace: 'normal',
          }}
        >
          <span style={{ fontWeight: 600, display: 'block', marginBottom: 3 }}>
            {fetchedDef?.term ?? term}
          </span>
          {loading ? (
            <span style={{ opacity: 0.6 }}>Loading…</span>
          ) : (
            <span>{displayDef ?? 'No definition available.'}</span>
          )}
          {/* Arrow */}
          <span
            style={{
              position: 'absolute',
              top: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderTop: '5px solid var(--text-primary)',
            }}
          />
        </span>
      )}
    </span>
  )
}

/** Wraps text and auto-detects glossary terms to make them hoverable */
export function GlossaryText({
  text,
  terms,
}: {
  text: string
  terms: GlossaryTerm[]
}) {
  if (!terms.length) return <span>{text}</span>

  // Build a regex from all known terms and aliases
  const allTerms = terms.flatMap((t) => [t.term, ...t.aliases].filter(Boolean))
  const sorted = allTerms.sort((a, b) => b.length - a.length) // longer first
  const pattern = new RegExp(
    `\\b(${sorted.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
    'gi'
  )

  const parts = text.split(pattern)
  const termMap = new Map(
    terms.flatMap((t) =>
      [t.term, ...t.aliases].map((alias) => [alias.toLowerCase(), t])
    )
  )

  return (
    <>
      {parts.map((part, i) => {
        const match = termMap.get(part.toLowerCase())
        if (match) {
          return (
            <GlossaryTooltip key={i} term={match.slug} definition={match.short_definition}>
              {part}
            </GlossaryTooltip>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </>
  )
}
