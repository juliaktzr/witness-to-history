import type React from 'react'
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

  if (!figure || !node) {
    // The validator should prevent this; keep a safe exit anyway.
    return (
      <Frame title="Missing dialogue" actions={<button type="button" className="btn" onClick={onLeave}>Back</button>}>
        <p className="placeholder">Content coming soon: dialogue "{nodeId}"</p>
      </Frame>
    )
  }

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
      <div className="speech" key={nodeId}>
        <div className="speaker">
          <ContentImage image={figure.portrait} label={`portrait of ${figure.name}`} className="portrait" />
          <span className="speaker-plinth" aria-hidden="true" />
        </div>
        <div className="speech-bubble">
          <ContentText value={node.text} label="what they say" className="lead" terms />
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
    </Frame>
  )
}
