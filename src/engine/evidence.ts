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

/**
 * A short version for the picker: whole sentences up to about 120 characters.
 * A very short first sentence ("Something between.") means nothing on its
 * own, so keep adding sentences until the line is at least 40 characters.
 */
export function shorten(text: string): string {
  const sentences = text.match(/[^.!?]+[.!?]+["”’]?(?=\s|$)/g)?.map((x) => x.trim()) ?? [text.trim()]
  let out = ''
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence}` : sentence
    if (out && (out.length >= 40 || next.length > 120)) break
    out = next
  }
  if (out.length <= 120) return out
  const cut = out.slice(0, 120)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 60 ? cut.lastIndexOf(' ') : 120)}…`
}
