import type { LetterAssignment, Scenario } from '../content/types'
import { replyName } from '../content/letters'
import type { LetterDraft } from '../engine/letters'
import { ReplyCard } from './ReplyCard'

interface Props {
  scenario: Scenario
  assignment: LetterAssignment
  draft: LetterDraft
  playerName?: string
  /** Which replies to show under the piece. */
  replies?: 'all' | 'final' | 'none'
}

/** The finished piece, read-only, with its footnotes and replies. Used on Write (sealed), in the journal, and on History. */
export function LetterArtifact({ scenario, assignment, draft, playerName, replies = 'all' }: Props) {
  const from = replyName(scenario, assignment)
  const evidence = draft.evidence
    .map((id) => {
      const node = scenario.dialogue[id]
      const figure = scenario.figures.find((f) => f.id === node?.figure)
      return node && figure ? { id, name: figure.name, text: node.text } : null
    })
    .filter((e) => e !== null)
  const shown = replies === 'none' ? [] : replies === 'final' ? draft.replies.slice(-1) : draft.replies

  return (
    <div className="letter-artifact" data-read-skip>
      {draft.form === 'notice' ? (
        <div className="parchment notice-sheet">
          <p className="notice-headline">{draft.headline.trim() || 'NOTICE'}</p>
          {draft.slogan.trim() && <p className="notice-slogan">{draft.slogan}</p>}
          <ol className="notice-reasons">
            {draft.reasons
              .filter((r) => r.trim())
              .map((r, i) => (
                <li key={i}>{r}</li>
              ))}
          </ol>
        </div>
      ) : (
        <div className="parchment letter-sheet">
          <p className="letter-greeting">{draft.greeting}</p>
          <p className="letter-body">{draft.body}</p>
          <p className="letter-signoff">
            {draft.signoff}
            {playerName && (
              <>
                <br />
                {playerName}
              </>
            )}
          </p>
        </div>
      )}
      {evidence.length > 0 && (
        <ol className="letter-footnotes">
          {evidence.map((e) => (
            <li key={e.id}>
              {e.name}: “{e.text}”
            </li>
          ))}
        </ol>
      )}
      {shown.map((r, i) => (
        <ReplyCard
          key={i}
          from={from}
          text={r.text}
          heading={draft.replies.length > 1 && replies === 'all' ? `${i === 0 ? 'First reply' : 'Reply to your revision'} from ${from}` : undefined}
        />
      ))}
    </div>
  )
}
