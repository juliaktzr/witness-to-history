import type { LetterAssignment, LettersContent, Scenario } from './types.ts'
import type { ValidationIssue } from './validate.ts'

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

const nonEmpty = (v: unknown) => typeof v === 'string' && v.trim() !== ''

/**
 * Checks content/letters/<scenario-id>.json. Any problem means the letters
 * step is left out for that scenario (the rest of the game still works), and
 * the problems show in the content warning banner.
 */
export function validateLetters(raw: unknown, scenario: Scenario): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const err = (path: string, message: string) => issues.push({ path: `letters.${path}`, message })
  if (!isObject(raw)) {
    err('(file)', 'The letters file is not a JSON object.')
    return issues
  }
  if (!nonEmpty(raw.studentRole)) err('studentRole', 'Must be text.')
  if (!nonEmpty(raw.reflectionQuestion)) err('reflectionQuestion', 'Must be text.')
  if (raw.noticePlace != null && !nonEmpty(raw.noticePlace)) err('noticePlace', 'Must be text, or leave it out.')
  if (!Array.isArray(raw.challengeCards) || raw.challengeCards.length === 0 || !raw.challengeCards.every(nonEmpty)) {
    err('challengeCards', 'Must be a list of at least one question.')
  }
  if (!Array.isArray(raw.assignments) || raw.assignments.length === 0) {
    err('assignments', 'Must be a list of at least one assignment.')
    return issues
  }
  const ids = new Set<string>()
  const figureIds = new Set(scenario.figures.map((f) => f.id))
  raw.assignments.forEach((a: unknown, i: number) => {
    const p = `assignments[${i + 1}]`
    if (!isObject(a)) {
      err(p, 'Must be an object.')
      return
    }
    for (const key of ['id', 'to', 'task', 'replyFrom', 'side', 'fallback'] as const) {
      if (!nonEmpty(a[key])) err(`${p}.${key}`, 'Must be text.')
    }
    if (typeof a.id === 'string') {
      if (ids.has(a.id)) err(`${p}.id`, `"${a.id}" is used twice.`)
      ids.add(a.id)
    }
    if (typeof a.direct !== 'boolean') err(`${p}.direct`, 'Use true or false.')
    if (typeof a.aiReply !== 'boolean') err(`${p}.aiReply`, 'Use true or false.')
    if (typeof a.replyFrom === 'string' && !figureIds.has(a.replyFrom) && !nonEmpty(a.replyRole)) {
      err(`${p}.replyRole`, `"${a.replyFrom}" is not a figure ID, so it needs a replyRole.`)
    }
  })
  return issues
}

/** The display name of whoever replies: the figure's name, or the replyFrom text itself. */
export function replyName(scenario: Scenario, a: LetterAssignment): string {
  return scenario.figures.find((f) => f.id === a.replyFrom)?.name ?? a.replyFrom
}

/** "your cousin in London" -> "Your cousin in London", for the start of a sentence. */
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function noticePlace(letters: LettersContent): string {
  return letters.noticePlace ?? 'on the meeting house door'
}

/**
 * The pre-filled, editable greeting: "Dear {to}," tidied so it reads like a
 * letter. "The Committee of Inspection" -> "Dear Committee of Inspection,",
 * "Mr. Carnegie, in Scotland" -> "Dear Mr. Carnegie,".
 */
export function greetingFor(to: string): string {
  const name = to.split(',')[0].replace(/^(the|your)\s+/i, '').trim()
  return `Dear ${name || to},`
}
