import { greetingFor } from '../content/letters'

/**
 * The student's Town Meeting piece (letter or public notice), one per
 * scenario, plus their answers to the look-back question on the History
 * screen. Kept in this browser only, like the journal notes. "Start over"
 * clears both so the next student on a shared Chromebook starts fresh.
 */

export type LetterForm = 'letter' | 'notice'

export interface LetterReply {
  text: string
  /** True when the pre-written reply was used. For debugging only: never shown to students. */
  fallback: boolean
}

export interface LetterDraft {
  assignmentId: string
  /** True when the assignment came from "My teacher gave me a number" rather than the random draw. */
  fromTeacher: boolean
  /** The envelope has been opened (so a refresh shows the card, not the envelope again). */
  opened: boolean
  form: LetterForm | null
  greeting: string
  body: string
  signoff: string
  headline: string
  slogan: string
  reasons: [string, string, string]
  /** Dialogue node IDs the student picked as evidence. At most 2. */
  evidence: string[]
  /** Up to 2: the first reply, and the reply to the revision. */
  replies: LetterReply[]
  /** The student chose "Revise" after the first reply. */
  revised: boolean
  /** The writing exactly as first sent, so the revision reply can see what changed. Never includes the name or sign-off. */
  firstSent: string
  sealed: boolean
}

export const MAX_EVIDENCE = 2
export const MAX_CHARS = 1500
export const DEFAULT_SIGNOFF = 'Your neighbor,'

const LETTER_PREFIX = 'wth.letter.'
const ANSWERS_PREFIX = 'wth.lookback.'

export function newDraft(assignmentId: string, to: string): LetterDraft {
  return {
    assignmentId,
    fromTeacher: false,
    opened: false,
    form: null,
    greeting: greetingFor(to),
    body: '',
    signoff: DEFAULT_SIGNOFF,
    headline: '',
    slogan: '',
    reasons: ['', '', ''],
    evidence: [],
    replies: [],
    revised: false,
    firstSent: '',
    sealed: false,
  }
}

const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d)

export function loadLetter(scenarioId: string): LetterDraft | null {
  try {
    const raw = localStorage.getItem(LETTER_PREFIX + scenarioId)
    if (!raw) return null
    const p = JSON.parse(raw)
    if (!p || typeof p.assignmentId !== 'string') return null
    const reasons = Array.isArray(p.reasons) ? p.reasons : []
    return {
      assignmentId: p.assignmentId,
      fromTeacher: p.fromTeacher === true,
      opened: p.opened === true,
      form: p.form === 'letter' || p.form === 'notice' ? p.form : null,
      greeting: str(p.greeting),
      body: str(p.body),
      signoff: str(p.signoff, DEFAULT_SIGNOFF),
      headline: str(p.headline),
      slogan: str(p.slogan),
      reasons: [str(reasons[0]), str(reasons[1]), str(reasons[2])],
      evidence: Array.isArray(p.evidence) ? p.evidence.filter((e: unknown) => typeof e === 'string').slice(0, MAX_EVIDENCE) : [],
      replies: Array.isArray(p.replies)
        ? p.replies
            .filter((r: unknown) => typeof (r as LetterReply)?.text === 'string')
            .slice(0, 2)
            .map((r: LetterReply) => ({ text: r.text, fallback: r.fallback === true }))
        : [],
      revised: p.revised === true,
      firstSent: str(p.firstSent),
      sealed: p.sealed === true,
    }
  } catch {
    return null
  }
}

export function saveLetter(scenarioId: string, draft: LetterDraft) {
  try {
    localStorage.setItem(LETTER_PREFIX + scenarioId, JSON.stringify(draft))
  } catch {
    /* private mode or blocked storage: the piece still works until the page closes */
  }
}

/** Look-back answers on the History screen, keyed by question ID. */
export type Answers = Record<string, string>

export function loadAnswers(scenarioId: string): Answers {
  try {
    const raw = localStorage.getItem(ANSWERS_PREFIX + scenarioId)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    if (!parsed || typeof parsed !== 'object') return {}
    return Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === 'string')) as Answers
  } catch {
    return {}
  }
}

export function saveAnswers(scenarioId: string, answers: Answers) {
  try {
    localStorage.setItem(ANSWERS_PREFIX + scenarioId, JSON.stringify(answers))
  } catch {
    /* see saveLetter */
  }
}

export function clearAllLetters() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(LETTER_PREFIX) || key.startsWith(ANSWERS_PREFIX)) localStorage.removeItem(key)
    }
  } catch {
    /* nothing saved, nothing to clear */
  }
}

export function wordCount(text: string): number {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length
}

/** Everything the student typed in the chosen form (greeting and body for a letter). Sign-off excluded. */
export function writtenText(d: LetterDraft): string {
  if (d.form === 'notice') return [d.headline, d.slogan, ...d.reasons].join('\n')
  return `${d.greeting}\n${d.body}`
}

/** Words that count toward the length guidance: the letter body, or every notice field. */
export function countedWords(d: LetterDraft): number {
  return d.form === 'notice' ? wordCount([d.headline, d.slogan, ...d.reasons].join(' ')) : wordCount(d.body)
}

/** True when there is nothing to send yet. */
export function isEmpty(d: LetterDraft): boolean {
  if (d.form === 'notice') return [d.headline, d.slogan, ...d.reasons].every((s) => s.trim() === '')
  return d.body.trim() === ''
}

/** Anything typed at all, in either form (used to warn before switching forms). */
export function hasWriting(d: LetterDraft): boolean {
  return d.body.trim() !== '' || [d.headline, d.slogan, ...d.reasons].some((s) => s.trim() !== '')
}
