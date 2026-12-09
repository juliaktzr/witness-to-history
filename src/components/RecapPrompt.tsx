import { useState } from 'react'
import { RECAP_LABEL, type RecapStep } from '../engine/recap'

interface Props {
  /** The chapter the student just finished. */
  step: RecapStep
  /** Builds the recap (AI or pre-built) and saves it to the journal; resolves with the bullets saved. */
  onAdd: () => Promise<string[]>
  onOpenJournal: () => void
  onClose: () => void
}

type Phase = 'ask' | 'writing' | 'saved'

/**
 * A small card at the bottom of the screen after each chapter: "Briefing
 * done. Add a recap to your journal?" Never blocks the game: the student can
 * keep playing, skip it, or add the recap and keep going.
 */
export function RecapPrompt({ step, onAdd, onOpenJournal, onClose }: Props) {
  const [phase, setPhase] = useState<Phase>('ask')
  const [bullets, setBullets] = useState<string[]>([])

  async function add() {
    setPhase('writing')
    const saved = await onAdd()
    setBullets(saved)
    setPhase('saved')
  }

  return (
    <aside className="recap-card" aria-label="Journal recap" aria-live="polite" data-read-skip>
      <p className="recap-kicker">
        <span aria-hidden="true">📝</span> {RECAP_LABEL[step]} {phase === 'saved' ? 'recap saved to your journal' : 'done'}
      </p>
      {phase === 'ask' && (
        <>
          <p className="recap-text">Add a quick recap of the top points to your journal?</p>
          <div className="recap-actions">
            <button type="button" className="btn btn-small" onClick={onClose}>
              Not now
            </button>
            <button type="button" className="btn btn-small btn-primary" onClick={add}>
              Add recap
            </button>
          </div>
        </>
      )}
      {phase === 'writing' && <p className="recap-text recap-writing">Writing your recap…</p>}
      {phase === 'saved' && (
        <>
          <ul className="recap-list">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <div className="recap-actions">
            <button type="button" className="btn btn-small" onClick={onOpenJournal}>
              Open journal
            </button>
            <button type="button" className="btn btn-small btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
