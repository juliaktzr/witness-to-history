import type { Figure, Scenario } from '../content/types'
import type { TalkEntry } from './state'

export interface EvidenceLine {
  nodeId: string
  text: string
}

export interface EvidenceGroup {
  figure: Figure
  lines: EvidenceLine[]
}

/**
 * Lines figures actually said to this student, grouped by figure in scenario
 * order, without repeats. Only the figures' lines, never the student's picks.
 */
export function evidenceGroups(scenario: Scenario, talkLog: TalkEntry[]): { groups: EvidenceGroup[]; skipped: Figure[] } {
  const groups: EvidenceGroup[] = []
  const skipped: Figure[] = []
  for (const figure of scenario.figures) {
    const seen = new Set<string>()
    const lines: EvidenceLine[] = []
    for (const e of talkLog) {
      if (e.kind !== 'figure' || e.figureId !== figure.id || seen.has(e.nodeId)) continue
      const text = scenario.dialogue[e.nodeId]?.text
      if (!text) continue
      seen.add(e.nodeId)
      lines.push({ nodeId: e.nodeId, text })
    }
    if (lines.length > 0) groups.push({ figure, lines })
    else skipped.push(figure)
  }
  return { groups, skipped }
}

/** First sentence, or about 120 characters, whichever is shorter. */
export function shorten(text: string): string {
  const first = text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text
  if (first.length <= 120) return first
  const cut = first.slice(0, 120)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 60 ? cut.lastIndexOf(' ') : 120)}…`
}
