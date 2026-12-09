import { replyName } from '../content/letters'
import type { Scenario } from '../content/types'
import { shorten } from './evidence'
import type { LetterDraft } from './letters'
import type { GameState, JourneyStep } from './state'

/**
 * Step recaps: when a student finishes a chapter, they can add two or three
 * top-points notes to their journal, like notes after a meeting.
 *
 * Briefing, People and Outcome ask the AI (POST /api/react with kind
 * "recap"), which reads only the game's own content: the browser sends
 * content IDs, never anything the student wrote. Write and Decision are
 * about the student's own choices, so they are written here, with no AI.
 * Every recap has a pre-built version for when the AI is off or slow.
 */

export type RecapStep = Exclude<JourneyStep, 'history'>

export const RECAP_LABEL: Record<RecapStep, string> = {
  briefing: 'Briefing',
  people: 'People',
  write: 'Writing',
  decision: 'Vote',
  outcome: 'Outcome',
}

/** Give up on the AI after this long and use the pre-built recap. */
const TIMEOUT_MS = 9000

function firstSentence(text: string): string {
  const s = text.match(/^.+?[.!?]["”’]?(?=\s|$)/)?.[0] ?? text
  return s.length > 140 ? `${s.slice(0, 137).replace(/\s+\S*$/, '')}…` : s
}

/** The no-AI recap, from content and the student's own choices. */
export function builtRecap(step: RecapStep, scenario: Scenario, state: GameState, letter: LetterDraft | null): string[] {
  switch (step) {
    case 'briefing':
      return scenario.briefing.slice(0, 3).map((b) => firstSentence(b.text))
    case 'people': {
      const out: string[] = []
      for (const f of scenario.figures) {
        const said = state.talkLog.find((e) => e.kind === 'figure' && e.figureId === f.id)
        const text = said?.kind === 'figure' ? scenario.dialogue[said.nodeId]?.text : undefined
        if (text) out.push(`${f.name}: “${shorten(text)}”`)
      }
      return out.length ? out.slice(0, 3) : ['You moved on without talking to anyone.']
    }
    case 'write': {
      const letters = scenario.letters
      const a = letters?.assignments.find((x) => x.id === letter?.assignmentId)
      if (!letters || !a || !letter?.form) return ['You did not write anything before the meeting.']
      const out = [`Your assignment: ${firstSentence(a.task)}`, `You wrote a ${letter.form === 'notice' ? 'public notice' : 'letter'} to ${a.to.replace(/^(Your|The) /, (m) => m.toLowerCase())}.`]
      const reply = letter.replies[letter.replies.length - 1]?.text
      if (reply) out.push(`${replyName(scenario, a).replace(/^./, (c) => c.toUpperCase())} replied: “${shorten(reply.replace(/^[^"“]*["“]/, '').replace(/["”]\s*$/, ''))}”`)
      return out
    }
    case 'decision': {
      const chosen = scenario.decision.options.find((o) => o.outcome === state.outcomeId)
      // What the student could not know is the point of the lesson, so it goes with the choice.
      return [chosen ? `You chose: ${chosen.text}` : 'You made your choice.', `What you could not know: ${firstSentence(scenario.decision.context)}`]
    }
    case 'outcome': {
      const o = state.outcomeId ? scenario.outcomes[state.outcomeId] : undefined
      if (!o) return ['You saw what followed from your choice.']
      const sentences = o.text.match(/[^.!?]+[.!?]+["”’]?/g)?.map((x) => x.trim()) ?? [o.text]
      return [o.title.endsWith('.') ? o.title : `${o.title}.`, ...sentences.slice(0, 2)]
    }
  }
}

/** The recap for a finished step: the AI's when it answers in time, otherwise the pre-built one. */
export async function makeRecap(step: RecapStep, scenario: Scenario, state: GameState, letter: LetterDraft | null): Promise<string[]> {
  const built = builtRecap(step, scenario, state, letter)
  if (step === 'write' || step === 'decision') return built
  const body = {
    kind: 'recap',
    scenarioId: scenario.id,
    step,
    nodeIds: step === 'people' ? state.talkLog.flatMap((e) => (e.kind === 'figure' ? [e.nodeId] : [])) : undefined,
    outcomeId: step === 'outcome' ? (state.outcomeId ?? undefined) : undefined,
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch('/api/react', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    if (!res.ok) return built
    const data = (await res.json()) as { bullets?: unknown }
    const bullets = Array.isArray(data.bullets) ? data.bullets.filter((b): b is string => typeof b === 'string' && b.trim() !== '') : []
    return bullets.length >= 2 ? bullets.slice(0, 3) : built
  } catch {
    return built
  } finally {
    clearTimeout(timer)
  }
}

/** Adds a recap to the end of the journal's notes page, under a small heading. */
export function appendRecap(existing: string, step: RecapStep, bullets: string[]): string {
  const block = `📝 ${RECAP_LABEL[step]}\n${bullets.map((b) => `• ${b}`).join('\n')}`
  const before = existing.trimEnd()
  return before ? `${before}\n\n${block}` : block
}
