import type React from 'react'
import { useState } from 'react'
import { ChoiceButton } from '../components/ChoiceButton'
import { ContentImage } from '../components/ContentImage'
import { ContentText } from '../components/ContentText'
import { Frame } from '../components/Frame'
import { SourceList } from '../components/SourceList'
import type { Scenario } from '../content/types'

interface Props {
  scenario: Scenario
  figureId: string
  nodeId: string
  onChoice: (next: string, text: string) => void
  onLeave: () => void
}

export function Dialogue({ scenario, figureId, nodeId, onChoice, onLeave }: Props) {
  const figure = scenario.figures.find((f) => f.id === figureId)
  const node = scenario.dialogue[nodeId]
  // Which line the student tapped to show in full (resets on each new line).
  const [skipped, setSkipped] = useState<string | null>(null)

  if (!figure || !node) {
    // The validator should prevent this; keep a safe exit anyway.
    return (
      <Frame title="Missing dialogue" actions={<button type="button" className="btn" onClick={onLeave}>Back</button>}>
        <p className="placeholder">Content coming soon: dialogue "{nodeId}"</p>
      </Frame>
    )
  }

  const wordCount = (node.text ?? '').split(/\s+/).filter(Boolean).length

  return (
    <Frame
      kicker={figure.role}
      title={figure.name}
      step="people"
      actions={
        // When the figure has nothing more to say, make the way out the obvious next step.
        node.choices.length === 0 ? (
          <button type="button" className="btn btn-primary" onClick={onLeave}>
            Back to town
          </button>
        ) : (
          <button type="button" className="btn" onClick={onLeave}>
            End conversation
          </button>
        )
      }
    >
      <div
        className={`dialogue-reveal ${skipped === nodeId ? 'reveal-skip' : ''}`}
        key={nodeId}
        style={{ '--words': Math.min(wordCount, 70) } as React.CSSProperties}
      >
      <div className="speech">
        <div className="speaker">
          <ContentImage image={figure.portrait} label={`portrait of ${figure.name}`} className="portrait" />
          <span className="speaker-plinth" aria-hidden="true" />
        </div>
        {/* Tapping the speech shows the whole line at once. */}
        <div className="speech-bubble" onClick={() => setSkipped(nodeId)}>
          <ContentText value={node.text} label="what they say" className="lead" terms revealWords />
          <SourceList ids={node.sources} scenario={scenario} />
        </div>
      </div>

      {node.choices.length > 0 ? (
        <>
          <h2 className="section-heading">What do you say?</h2>
          <ul className="choice-list">
            {node.choices.map((c, i) => (
              <li key={i} className="stagger" style={{ '--i': i } as React.CSSProperties}>
                <ChoiceButton text={c.text} label={`choice ${i + 1}`} onClick={() => onChoice(c.next, c.text)} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="muted">That is all {figure.name} has to say for now. Head back to town to meet someone else.</p>
      )}
      </div>
    </Frame>
  )
}
