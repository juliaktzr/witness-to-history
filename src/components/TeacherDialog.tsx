import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { Scenario } from '../content/types'

interface Props {
  open: boolean
  /** Every scenario that loaded; only those with letters content get a tab. */
  scenarios: Scenario[]
  /** The era in progress, if any, so its tab opens first. */
  currentId: string | null
  onClose: () => void
}

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Challenge cards for one era: shuffled, no repeats until every card has been shown. */
function ChallengeDeck({ cards }: { cards: string[] }) {
  const [deck, setDeck] = useState<number[]>(() => shuffled(cards.length))
  const [shown, setShown] = useState<number | null>(null)
  const [drawn, setDrawn] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [newRound, setNewRound] = useState(false)

  function draw() {
    let d = deck
    let round = false
    if (d.length === 0) {
      // Every card has been shown: reshuffle, but never repeat the card just shown.
      d = shuffled(cards.length)
      if (d.length > 1 && d[d.length - 1] === shown) d = [d[d.length - 1], ...d.slice(0, -1)]
      round = true
    }
    setShown(d[d.length - 1])
    setDeck(d.slice(0, -1))
    setDrawn(round ? 1 : drawn + 1)
    setNewRound(round)
  }

  return (
    <section className="teacher-section" aria-labelledby="challenge-heading">
      <h3 id="challenge-heading" className="teacher-heading">
        Challenge cards
      </h3>
      <button type="button" className="btn btn-primary teacher-draw" onClick={draw}>
        Draw a challenge card
      </button>
      <div className="challenge-card" aria-live="polite">
        {shown === null ? (
          <p className="challenge-empty">Press the button to draw a card.</p>
        ) : (
          <>
            <p className="challenge-count">
              Card {drawn} of {cards.length}
              {newRound ? ' (all cards shown, new round)' : ''}
            </p>
            <p className="challenge-text">{cards[shown]}</p>
          </>
        )}
      </div>
      <button type="button" className="link-button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
        {showAll ? 'Hide all cards' : 'Show all cards'}
      </button>
      {showAll && (
        <ol className="teacher-list">
          {cards.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
      )}
    </section>
  )
}

/**
 * "For teachers": how to run the in-class Town Meeting, with a challenge card
 * drawer, assignment numbers, and the vote options. Large text so it can be
 * projected. Opened from the ☰ menu on any screen.
 */
export function TeacherDialog({ open, scenarios, currentId, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()
  const eras = scenarios.filter((s) => s.letters)
  const [tab, setTab] = useState<string | null>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      setTab(eras.some((s) => s.id === currentId) ? currentId : (eras[0]?.id ?? null))
      d.showModal()
    }
    if (!open && d.open) d.close()
  }, [open, currentId, eras])

  const era = eras.find((s) => s.id === tab) ?? eras[0]
  const letters = era?.letters

  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const i = eras.findIndex((s) => s.id === era?.id)
    let n = -1
    if (e.key === 'ArrowRight') n = (i + 1) % eras.length
    else if (e.key === 'ArrowLeft') n = (i - 1 + eras.length) % eras.length
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = eras.length - 1
    if (n < 0) return
    e.preventDefault()
    setTab(eras[n].id)
    tabRefs.current[n]?.focus()
  }

  return (
    <dialog
      ref={ref}
      className="source-panel teacher-dialog"
      aria-labelledby={`${baseId}-title`}
      onClose={onClose}
    >
      {open && (
        <div className="source-panel-body">
          <div className="journal-head">
            <p className="kicker">
              <span aria-hidden="true">📋</span> For teachers
            </p>
            <button type="button" className="btn btn-small" onClick={onClose}>
              Close ✕
            </button>
          </div>

          {eras.length === 0 || !era || !letters ? (
            <>
              <h2 id={`${baseId}-title`} className="source-panel-title">
                Town Meeting Day
              </h2>
              <p>No era has Town Meeting content yet.</p>
            </>
          ) : (
            <>
              {eras.length > 1 && (
                <div className="journal-tabs" role="tablist" aria-label="Eras" onKeyDown={onTabKey}>
                  {eras.map((s, i) => {
                    const selected = s.id === era.id
                    return (
                      <button
                        key={s.id}
                        ref={(el) => {
                          tabRefs.current[i] = el
                        }}
                        type="button"
                        role="tab"
                        id={`${baseId}-tab-${s.id}`}
                        aria-selected={selected}
                        aria-controls={`${baseId}-panel`}
                        tabIndex={selected ? 0 : -1}
                        className="journal-tab"
                        onClick={() => setTab(s.id)}
                      >
                        <span>
                          {s.title} ({s.year})
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              <div
                role={eras.length > 1 ? 'tabpanel' : undefined}
                id={`${baseId}-panel`}
                aria-labelledby={eras.length > 1 ? `${baseId}-tab-${era.id}` : undefined}
                className="teacher-page"
              >
                <h2 id={`${baseId}-title`} className="source-panel-title teacher-title">
                  Town Meeting Day
                </h2>
                <p className="teacher-era">
                  {era.title}, {era.location}, {era.year}
                </p>
                <p>
                  Before they voted, students wrote a letter or public notice for an assigned side and got a reply from the
                  person they wrote to. Use this activity to turn their writing into a town meeting. It takes about 25
                  minutes.
                </p>

                <ol className="teacher-steps">
                  <li>
                    <strong>Print.</strong> Students print or save their gazette (the button is on the last screen of the
                    game, "What really happened") and bring it to class.
                  </li>
                  <li>
                    <strong>Group (3 min).</strong> Students sit with others who have the same assignment number, or who
                    argued the same side.
                  </li>
                  <li>
                    <strong>Read (8 min).</strong> One volunteer from each side reads their writing aloud, and the reply
                    they got.
                  </li>
                  <li>
                    <strong>Challenge (8 min).</strong> Press "Draw a challenge card" below and project it. Someone who
                    argued the opposite side answers first, then the class joins in. Draw a new card every few minutes.
                  </li>
                  <li>
                    <strong>Vote (3 min).</strong> Hold the town meeting vote by show of hands, using the options below.
                    Compare the class result with how students voted in the game, and with what really happened.
                  </li>
                  <li>
                    <strong>Exit ticket (3 min).</strong> "Did anyone's writing change your mind? Whose, and what did it
                    say?"
                  </li>
                </ol>

                <ChallengeDeck key={era.id} cards={letters.challengeCards} />

                <section className="teacher-section" aria-labelledby={`${baseId}-numbers`}>
                  <h3 id={`${baseId}-numbers`} className="teacher-heading">
                    Assignment numbers for balancing sides
                  </h3>
                  <ol className="teacher-list teacher-assignments">
                    {letters.assignments.map((a) => (
                      <li key={a.id}>
                        <strong>To: {a.to}.</strong> {a.task} <span className="teacher-side">(Side: {a.side})</span>
                      </li>
                    ))}
                  </ol>
                  <p>
                    Want even sides? Give each student a number and have them choose "My teacher gave me a number" on their
                    assignment screen.
                  </p>
                </section>

                <section className="teacher-section" aria-labelledby={`${baseId}-vote`}>
                  <h3 id={`${baseId}-vote`} className="teacher-heading">
                    Vote options
                  </h3>
                  <p className="teacher-prompt">{era.decision.prompt}</p>
                  <ol className="teacher-list">
                    {era.decision.options.map((o, i) => (
                      <li key={i}>{o.text}</li>
                    ))}
                  </ol>
                </section>

                <p className="fine-print teacher-ai-note">
                  Replies from characters are written by AI and labeled "Imagined reply." Students cannot chat with the AI.
                  It reads their finished piece and replies once, or twice if they revise. No student names are sent. If the
                  AI is unavailable, a pre-written reply is shown instead.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  )
}
