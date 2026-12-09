import type React from 'react'
import { splitTerms } from '../content/glossary'
import { isPlaceholder } from '../content/types'
import { useGlossary } from './GlossaryContext'

interface Props {
  value: string | undefined
  /** Short label for what is missing, e.g. "outcome text". */
  label: string
  as?: 'p' | 'span' | 'h1' | 'h2' | 'h3'
  className?: string
  id?: string
  /** Underline glossary terms so students can tap them for a definition. For story text only. */
  terms?: boolean
  /**
   * Wrap each word in a span numbered with --w, so CSS can bring the words in
   * one after another (dialogue). The text itself is unchanged for screen
   * readers and read aloud.
   */
  revealWords?: boolean
}

/** Split plain text into word spans, keeping the spaces as plain text. */
function wordSpans(text: string, start: number, keyPrefix: string): { nodes: React.ReactNode[]; next: number } {
  let n = start
  const nodes = text.split(/(\s+)/).map((piece, i) => {
    if (piece === '' || /^\s+$/.test(piece)) return piece
    return (
      <span key={`${keyPrefix}-${i}`} className="reveal-word" style={{ '--w': n++ } as React.CSSProperties}>
        {piece}
      </span>
    )
  })
  return { nodes, next: n }
}

/**
 * Renders authored text. If the cell is empty or TODO, shows an obvious
 * placeholder instead. The engine never fills in content itself.
 */
export function ContentText({ value, label, as: Tag = 'p', className, id, terms, revealWords }: Props) {
  const { matcher, openTerm } = useGlossary()
  if (isPlaceholder(value)) {
    return (
      <Tag id={id} className={`placeholder ${className ?? ''}`} role={Tag === 'span' ? undefined : 'note'}>
        Content coming soon: {label}
      </Tag>
    )
  }
  const parts = terms && matcher && value ? splitTerms(value, matcher) : [value ?? '']
  let w = 0
  return (
    <Tag id={id} className={`content-text ${revealWords ? 'reveal-words' : ''} ${className ?? ''}`}>
      {parts.map((part, i) => {
        if (typeof part === 'string') {
          if (!revealWords) return part
          const { nodes, next } = wordSpans(part, w, String(i))
          w = next
          return nodes
        }
        return (
          <button
            key={i}
            type="button"
            className={`term ${revealWords ? 'reveal-word' : ''}`}
            style={revealWords ? ({ '--w': w++ } as React.CSSProperties) : undefined}
            aria-haspopup="dialog"
            aria-label={`${part.text}, what does it mean?`}
            onClick={() => openTerm(part.id)}
          >
            {part.text}
          </button>
        )
      })}
    </Tag>
  )
}
