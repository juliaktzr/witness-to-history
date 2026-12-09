import { AssignmentCard } from '../components/AssignmentCard'
import { FillButton } from '../demo/FillButton'
import { demoReflection } from '../demo/fillText'
import { ContentText } from '../components/ContentText'
import { Frame } from '../components/Frame'
import { LetterArtifact } from '../components/LetterArtifact'
import { SourceList } from '../components/SourceList'
import { replyName } from '../content/letters'
import type { Scenario } from '../content/types'
import { wordCount, type Answers, type LetterDraft } from '../engine/letters'

/** Answers need at least this many words before the end-of-game buttons unlock. */
const MIN_WORDS = 8

/** The look-back question ID for scenarios with letters content. */
const LOOKBACK_ID = 'lookback'

interface Props {
  scenario: Scenario
  outcomeId: string
  /** Figure IDs the student talked to this playthrough, for the printable summary. */
  visited: string[]
  /** The student's chosen name, if they have set up a player card. */
  playerName?: string
  /** The student's Town Meeting piece, if this scenario has letters content. */
  letter: LetterDraft | null
  answers: Answers
  onChangeAnswer: (questionId: string, text: string) => void
  onRestart: () => void
  onQuit: () => void
}

/**
 * The last screen of the game: what really happened, the student's own piece
 * from before the vote, one required look-back question, then print / play
 * again. Answers are saved in this browser only, like the journal.
 */
export function Reveal({ scenario, outcomeId, visited, playerName, letter, answers, onChangeAnswer, onRestart, onQuit }: Props) {
  const chosen = scenario.outcomes[outcomeId]
  const metFigures = scenario.figures.filter((f) => visited.includes(f.id))
  const letters = scenario.letters
  const assignmentIndex = letters && letter ? letters.assignments.findIndex((a) => a.id === letter.assignmentId) : -1
  const assignment = letters && assignmentIndex >= 0 ? letters.assignments[assignmentIndex] : undefined
  const showPiece = !!(assignment && letter?.form)

  // Scenarios with letters ask one question; others keep their own reflection prompts.
  const questions = letters ? [{ id: LOOKBACK_ID, prompt: letters.reflectionQuestion }] : scenario.reflection
  const done = questions.length === 0 || questions.some((q) => wordCount(answers[q.id] ?? '') >= MIN_WORDS)

  return (
    <Frame
      kicker="Historical reveal"
      title="What really happened"
      step="history"
      actions={
        <>
          <button type="button" className="btn" onClick={() => window.print()} disabled={!done} aria-describedby={done ? undefined : 'finish-hint'}>
            Print or save as PDF
          </button>
          <button type="button" className="btn" onClick={onQuit} disabled={!done} aria-describedby={done ? undefined : 'finish-hint'}>
            Choose another era
          </button>
          <button type="button" className="btn btn-primary" onClick={onRestart} disabled={!done} aria-describedby={done ? undefined : 'finish-hint'}>
            Play again and choose differently
          </button>
          {!done && (
            <p id="finish-hint" className="actions-note">
              Answer the question above to finish.
            </p>
          )}
        </>
      }
    >
      <div className="parchment parchment-record">
        <ContentText value={scenario.reveal.text} label="historical reveal" className="lead drop-cap" terms />
        <SourceList ids={scenario.reveal.sources} scenario={scenario} />
      </div>

      {chosen && (
        <p className="chosen-banner">
          You chose: <strong>{chosen.title}</strong>
        </p>
      )}

      {showPiece && assignment && letter && (
        <details className="wrote-card" data-read-skip>
          <summary>What you wrote before the vote</summary>
          <AssignmentCard assignment={assignment} className="parchment" />
          <LetterArtifact scenario={scenario} assignment={assignment} draft={letter} playerName={playerName} replies="final" />
        </details>
      )}

      {questions.length === 0 && <p className="placeholder">Content coming soon: reflection prompts</p>}
      {questions.map((q, i) => (
        <div key={q.id} className="reflect-block">
          <label htmlFor={`reflect-${q.id}`} className="reflect-label">
            <span className="kicker">{letters ? 'One last question' : `Question ${i + 1}`}</span>
            <ContentText value={q.prompt} label="reflection question" as="span" />
          </label>
          <FillButton onFill={() => onChangeAnswer(q.id, demoReflection(scenario.id))} what="the answer" />
          <textarea
            id={`reflect-${q.id}`}
            rows={4}
            value={answers[q.id] ?? ''}
            onChange={(e) => onChangeAnswer(q.id, e.target.value)}
            placeholder="Type your thoughts here."
          />
        </div>
      ))}

      {/* Hidden on screen; shown only when printing, styled like an old broadsheet (see index.css). */}
      <div className="printable-summary">
        <header className="gazette-head">
          <p className="gazette-kicker">
            A Gazette of {scenario.era}, {scenario.year}
          </p>
          <h1 className="gazette-title">{scenario.title}</h1>
          <p className="gazette-byline">
            As witnessed and set down by {playerName || 'A Traveler'}, of {scenario.location.replace(/^A /, 'a ')}
          </p>
        </header>

        {showPiece && assignment && letter && (
          <section className="print-piece">
            {letter.form === 'notice' ? (
              <div className="print-notice">
                <p className="print-notice-headline">{letter.headline.trim() || 'NOTICE'}</p>
                {letter.slogan.trim() && <p className="print-notice-slogan">{letter.slogan}</p>}
                <ol>
                  {letter.reasons
                    .filter((r) => r.trim())
                    .map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                </ol>
              </div>
            ) : (
              <>
                <h2>A Letter to {assignment.to}</h2>
                <p>{letter.greeting}</p>
                <p className="print-letter-body">{letter.body}</p>
                <p className="print-signoff">
                  {letter.signoff}
                  <br />
                  {playerName}
                </p>
              </>
            )}
            <p className="print-assignment">
              Assignment {assignmentIndex + 1}: {assignment.task}
            </p>
            {letter.evidence.length > 0 && (
              <ol className="print-footnotes">
                {letter.evidence.map((id) => {
                  const node = scenario.dialogue[id]
                  const figure = scenario.figures.find((f) => f.id === node?.figure)
                  return node && figure ? (
                    <li key={id}>
                      {figure.name}: “{node.text}”
                    </li>
                  ) : null
                })}
              </ol>
            )}
            {letter.replies.length > 0 && (
              <div className="print-reply">
                <p className="print-question">Reply from {replyName(scenario, assignment)}</p>
                <p className="print-answer">{letter.replies[letter.replies.length - 1].text}</p>
              </div>
            )}
          </section>
        )}

        <h2>People I Talked To</h2>
        {metFigures.length > 0 ? (
          <ul>
            {metFigures.map((f) => (
              <li key={f.id}>
                {f.name} — {f.role}
              </li>
            ))}
          </ul>
        ) : (
          <p>I did not talk to anyone before deciding.</p>
        )}

        <h2>My Decision</h2>
        <ContentText value={scenario.decision.prompt} label="decision prompt" />
        {chosen && (
          <p>
            <strong>What I chose:</strong> {chosen.title}
          </p>
        )}
        {chosen && <ContentText value={chosen.text} label="outcome text" className="print-lead" />}

        <h2>What Actually Happened</h2>
        <ContentText value={scenario.reveal.text} label="historical reveal" />

        <h2>Looking Back</h2>
        {questions.map((q, i) => (
          <div key={q.id} className="print-reflect-item">
            <p className="print-question">
              {questions.length > 1 ? `Q${i + 1}. ` : ''}
              <ContentText value={q.prompt} label="reflection question" as="span" />
            </p>
            <p className="print-answer">{answers[q.id]?.trim() || 'No answer written.'}</p>
          </div>
        ))}
      </div>
    </Frame>
  )
}
