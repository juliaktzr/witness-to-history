import { ContentText } from '../components/ContentText'
import { Frame } from '../components/Frame'
import { SourceList } from '../components/SourceList'
import type { Scenario } from '../content/types'

interface Props {
  scenario: Scenario
  outcomeId: string
  onNext: () => void
}

export function Outcome({ scenario, outcomeId, onNext }: Props) {
  const outcome = scenario.outcomes[outcomeId]
  // The option that led here. If two options share an outcome, the first is shown.
  const choice = scenario.decision.options.find((o) => o.outcome === outcomeId)
  return (
    <Frame
      kicker={outcome?.history === 'different' ? 'What if…' : 'What happens next'}
      title={outcome?.title}
      step="outcome"
      actions={
        <button type="button" className="btn btn-primary" onClick={onNext}>
          What really happened?
        </button>
      }
    >
      {choice && (
        <div className="outcome-choice">
          <p className="outcome-choice-label">You chose</p>
          <ContentText value={choice.text} label="your choice" className="outcome-choice-text" terms={false} />
          <p className="outcome-choice-arrow">
            <span aria-hidden="true">↓</span> Here is what happens because of that choice
          </p>
        </div>
      )}
      <div className="parchment">
        {outcome?.history && (
          <p className={`outcome-tag is-${outcome.history}`}>
            <span aria-hidden="true">{outcome.history === 'close' ? '📜' : '🔀'}</span>{' '}
            {outcome.history === 'close' ? 'Close to what really happened' : 'A different path from history'}
          </p>
        )}
        <ContentText value={outcome?.text} label="outcome text" className="lead drop-cap" terms />
        {outcome && <SourceList ids={outcome.sources} scenario={scenario} />}
      </div>
    </Frame>
  )
}
