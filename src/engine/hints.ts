import type { Scenario } from '../content/types'
import { evidenceGroups, shorten } from './evidence'
import type { TalkEntry } from './state'

/** The text a sentence starter puts in the box: "Because…" becomes "Because". */
export function starterStem(starter: string): string {
  return starter.replace(/…$/, '').trimEnd()
}

/** True when this starter's words are already in the box, so its button should be grayed out. */
export function starterUsed(starter: string, value: string): boolean {
  return value.toLowerCase().includes(starterStem(starter).toLowerCase())
}

interface Moment {
  figure: string
  asked?: string
  said: string
}

/**
 * Things figures told this student, one per figure first (so the three
 * reasons draw on different people), then more from whoever said the most.
 * Each keeps the question the student picked right before it, if any.
 */
function moments(scenario: Scenario, talkLog: TalkEntry[]): Moment[] {
  const { groups } = evidenceGroups(scenario, talkLog)
  const askedBefore = new Map<string, string>()
  let lastAsked: string | undefined
  for (const e of talkLog) {
    if (e.kind === 'start') lastAsked = undefined
    else if (e.kind === 'you') lastAsked = e.text
    else if (!askedBefore.has(e.nodeId) && lastAsked) {
      askedBefore.set(e.nodeId, lastAsked)
      lastAsked = undefined
    }
  }
  const out: Moment[] = []
  const longest = Math.max(0, ...groups.map((g) => g.lines.length))
  for (let row = 0; row < longest; row++) {
    for (const g of groups) {
      const line = g.lines[row]
      if (line) out.push({ figure: g.figure.name, asked: askedBefore.get(line.nodeId), said: shorten(line.text) })
    }
  }
  return out
}

const GENERIC = [
  'Think about who in town is helped or hurt most by this choice. Say it in one clear sentence.',
  'What would someone who disagrees with you say? Answer them in your reason.',
  'What happens next if the town does nothing? Warn your neighbors.',
]

/**
 * A hint for one reason on a public notice, built from the student's own
 * conversations: "You asked Mr. Hale … He told you …". Falls back to a
 * general prompt when the student has not talked to enough people.
 */
export function reasonHint(scenario: Scenario, talkLog: TalkEntry[], index: number): string {
  const m = moments(scenario, talkLog)[index]
  if (!m) return GENERIC[index % GENERIC.length]
  const asked = m.asked ? `When you asked ${m.figure}, “${m.asked}”, they told you: ` : `Remember what ${m.figure} told you: `
  return `${asked}“${m.said}” How does that help your side? Put it in your own words.`
}
