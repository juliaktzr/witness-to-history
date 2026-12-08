// Mirrors the JSON shape in CONTENT_SCHEMA.md. Keep the two in sync.

export interface ImageRef {
  src: string
  alt: string
}

/** A "you are here" pin drawn over a briefing image. x and y are percent of the image. */
export interface ImageMarker {
  x: number
  y: number
  label: string
}

export interface BriefingScreen {
  id: string
  heading: string
  text: string
  image?: ImageRef
  marker?: ImageMarker
  sources: string[]
}

export interface Figure {
  id: string
  name: string
  role: string
  isRealPerson: boolean
  portrait?: ImageRef
  startNode: string
  /** ID of the place on the town map where this figure stands. */
  place?: string
}

export interface DialogueChoice {
  text: string
  next: string // dialogue node ID or "END"
}

export interface DialogueNode {
  figure: string
  text: string
  sources: string[]
  choices: DialogueChoice[]
}

export interface DecisionOption {
  text: string
  outcome: string
}

export interface Decision {
  prompt: string
  context: string
  options: DecisionOption[]
}

/** How an outcome compares with what really happened. */
export type OutcomeHistory = 'close' | 'different'

export interface Outcome {
  title: string
  text: string
  sources: string[]
  /** Optional. Shows a small tag: "close" to history, or a "different" path. */
  history?: OutcomeHistory
}

export interface Reveal {
  text: string
  sources: string[]
}

export interface ReflectionPrompt {
  id: string
  prompt: string
}

export type SourceType =
  | 'document'
  | 'image'
  | 'map'
  | 'letter'
  | 'newspaper'
  | 'secondary'

export interface Source {
  title: string
  creator: string
  date: string
  type: SourceType
  url: string
  excerpt?: string
}

export type PlaceKind =
  | 'meeting_house'
  | 'shop'
  | 'farm'
  | 'house'
  | 'church'
  | 'tavern'
  | 'dock'
  | 'field'
  | 'signpost'
  | 'other'

/** One building or spot on the illustrated town map. x and y are percent of the map. */
export interface MapPlace {
  id: string
  label: string
  kind: PlaceKind
  x: number
  y: number
}

export interface ScenarioMap {
  places: MapPlace[]
  /** Place ID where the student is standing. */
  here?: string
}

/** A word students can tap for a short definition. */
export interface GlossaryEntry {
  id: string
  term: string
  /** Other spellings or forms that should open the same definition, e.g. "imports". */
  aliases: string[]
  definition: string
  sources: string[]
}

export interface Scenario {
  id: string
  title: string
  era: string
  year: number
  location: string
  summary: string
  coverImage?: ImageRef
  briefing: BriefingScreen[]
  figures: Figure[]
  dialogue: Record<string, DialogueNode>
  /** Optional. When present the figure hub is drawn as a town map. */
  map?: ScenarioMap
  decision: Decision
  outcomes: Record<string, Outcome>
  reveal: Reveal
  reflection: ReflectionPrompt[]
  sources: Record<string, Source>
  /** Optional. Terms underlined in story text; tapping one shows its definition. */
  glossary?: GlossaryEntry[]
  /**
   * Optional. Town Meeting Letters content. Not part of the scenario JSON:
   * loadScenarios attaches it from content/letters/<scenario-id>.json. When
   * missing, the game skips the Write step.
   */
  letters?: LettersContent
}

/** One town assignment a student can be given before the vote. */
export interface LetterAssignment {
  /** "a1", "a2", ... Assignment numbers are list positions (1-based), so order matters. */
  id: string
  to: string
  task: string
  /** Who writes back: a figure ID (e.g. "merchant"), or a display name for someone who is not a figure. */
  replyFrom: string
  /** Only when replyFrom is not a figure: who they are, for the AI prompt. */
  replyRole?: string
  /** How the reply comes about when it is not a direct answer, e.g. "reads it posted in town". For the AI prompt. */
  postedNote?: string
  /** Fixed opening for the stage direction (the cousin in London). */
  stageStart?: string
  /** True when the piece goes straight to the person who replies ("Send it to Mr. Hale"); false shows just "Send it". */
  direct: boolean
  /** For teachers only. Never shown to students. */
  side: string
  /** Pre-written reply, used whenever the AI is unavailable. */
  fallback: string
  /** False means never call the AI (Mr. Carnegie): the fallback is always used. */
  aiReply: boolean
}

export interface LettersContent {
  /** Where a public notice is posted: "on the meeting house door" (default) or "around town". */
  noticePlace?: string
  /** One line for the AI prompt, e.g. "a townsperson before the town meeting". */
  studentRole: string
  assignments: LetterAssignment[]
  challengeCards: string[]
  /** The required look-back question on the History screen. */
  reflectionQuestion: string
}

export const END = 'END'

/** True when a content field is an unfinished placeholder. */
export function isPlaceholder(value: string | undefined | null): boolean {
  if (value == null) return true
  const trimmed = value.trim()
  return trimmed === '' || trimmed.toUpperCase().startsWith('TODO')
}
