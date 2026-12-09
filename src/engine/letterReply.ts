import { capitalize, replyName } from '../content/letters'
import type { LetterAssignment, Scenario } from '../content/types'
import type { LetterDraft, LetterReply } from './letters'

/** Just under the function's 15 second limit (vercel.json), and 2 seconds more than the server waits on Google. */
const TIMEOUT_MS = 14000
/** Keep the "is reading…" moment on screen at least this long, even when the fallback is instant. */
const MIN_WAIT_MS = 1400
const MAX_REPLY_CHARS = 600

/**
 * Exactly what goes to /api/react, and nothing else: no name, no sign-off,
 * no profile or journal. See the spec, section 8.2.
 */
export interface ReplyRequest {
  scenarioId: string
  assignmentId: string
  form: 'letter' | 'notice'
  round: 1 | 2
  text?: string
  headline?: string
  slogan?: string
  reasons?: string[]
  evidence: string[]
  previousReply?: string
  /** Round 2 only: the student's first version, as it was sent in round 1. */
  previousText?: string
}

/**
 * The student's writing as one block of text: greeting and body for a letter,
 * or the labeled fields for a notice. No sign-off and no name.
 */
export function writingOf(draft: LetterDraft): string {
  if ((draft.form ?? 'letter') === 'letter') return `${draft.greeting.trim()}\n\n${draft.body.trim()}`
  return [`HEADLINE: ${draft.headline.trim()}`, `SLOGAN: ${draft.slogan.trim()}`, ...draft.reasons.map((r, i) => `REASON ${i + 1}: ${r.trim()}`)].join('\n')
}

export function buildRequest(scenario: Scenario, draft: LetterDraft): ReplyRequest {
  const form = draft.form ?? 'letter'
  const round = draft.replies.length === 0 ? 1 : 2
  const evidence = draft.evidence.map((id) => scenario.dialogue[id]?.text).filter((t): t is string => !!t)
  const req: ReplyRequest = { scenarioId: scenario.id, assignmentId: draft.assignmentId, form, round, evidence }
  if (form === 'letter') {
    // Greeting and body only. The sign-off and the student's name stay in the browser.
    req.text = writingOf(draft)
  } else {
    req.headline = draft.headline.trim()
    req.slogan = draft.slogan.trim()
    req.reasons = draft.reasons.map((r) => r.trim())
  }
  if (round === 2 && draft.replies[0]) req.previousReply = draft.replies[0].text
  if (round === 2 && draft.firstSent) req.previousText = draft.firstSent
  return req
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function askServer(req: ReplyRequest): Promise<string | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch('/api/react', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal: controller.signal,
    })
    if (!res.ok) return null
    const data: unknown = await res.json()
    const reply = (data as { reply?: unknown })?.reply
    if (typeof reply !== 'string') return null
    const text = reply.trim()
    return text && text.length <= MAX_REPLY_CHARS ? text : null
  } catch {
    // Offline, timed out, no /api here (npm run dev, GitHub Pages), or not JSON.
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The reply to a sent piece. Never throws and never shows an error: anything
 * that goes wrong gives the pre-written reply for the assignment.
 */
export async function getReply(scenario: Scenario, assignment: LetterAssignment, draft: LetterDraft): Promise<LetterReply> {
  const started = Date.now()
  const text = assignment.aiReply ? await askServer(buildRequest(scenario, draft)) : null
  const left = MIN_WAIT_MS - (Date.now() - started)
  if (left > 0) await wait(left)
  if (text) return { text, fallback: false }
  // On a revision, repeating the first reply word for word would look broken,
  // so the fallback for round 2 is a short, general reaction instead.
  const round = draft.replies.length === 0 ? 1 : 2
  if (round === 2 && draft.replies[0]?.text === assignment.fallback) {
    return { text: revisionFallback(scenario, assignment), fallback: true }
  }
  return { text: assignment.fallback, fallback: true }
}

/** A neutral second reply for when the AI cannot answer a revision. */
function revisionFallback(scenario: Scenario, assignment: LetterAssignment): string {
  const name = capitalize(replyName(scenario, assignment))
  // Carnegie never replies; keep his assignment's line as is.
  if (!assignment.aiReply) return assignment.fallback
  return `${name} reads it through a second time, more slowly. "You have thought harder about this since the first time. I am not sure you are right, but I will keep your words in mind."`
}
