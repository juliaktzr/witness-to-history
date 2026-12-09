import type React from 'react'
import { ContentImage } from '../components/ContentImage'
import { ContentText } from '../components/ContentText'
import { Frame } from '../components/Frame'
import type { LoadedScenario } from '../content/loadScenarios'
import type { Scenario } from '../content/types'

interface Props {
  scenarios: LoadedScenario[]
  /** Scenario IDs this player has already finished. */
  completed: string[]
  onChoose: (scenario: Scenario) => void
}

export function EraSelect({ scenarios, completed, onChoose }: Props) {
  return (
    <Frame kicker="Witness to History" title="Choose a moment in time">
      <ol className="how-it-works" aria-label="How each journey works">
        {['Read the briefing', 'Meet the people', 'Make your case', 'Decide', 'See what really happened'].map((step, i) => (
          <li key={step}>
            <span className="how-num" aria-hidden="true">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      {scenarios.length === 0 && (
        <p className="placeholder">No scenarios found in content/scenarios.</p>
      )}
      <ul className="card-list era-list">
        {scenarios.map(({ file, scenario, validation }, i) =>
          scenario ? (
            <li key={file} className={`card era-card stagger ${completed.includes(scenario.id) ? 'is-earned' : ''}`} style={{ '--i': i } as React.CSSProperties}>
              <div className="era-cover">
                <ContentImage image={scenario.coverImage} label="cover" className="card-image" />
                <span className="era-seal" aria-hidden="true">
                  {scenario.year}
                </span>
              </div>
              <div className="card-body">
                <p className="kicker">
                  {scenario.era} · {scenario.year}
                </p>
                <h2 className="card-title">
                  {scenario.title}
                  {completed.includes(scenario.id) && <span className="badge"> Seal earned</span>}
                </h2>
                <ContentText value={scenario.location} label="location" className="muted" />
                <ContentText value={scenario.summary} label="summary" />
                <button type="button" className="btn btn-primary" onClick={() => onChoose(scenario)}>
                  {completed.includes(scenario.id) ? `Return to ${scenario.year}` : `Travel to ${scenario.year}`}
                </button>
              </div>
            </li>
          ) : (
            <li key={file} className="card card-error" aria-label={`Scenario ${file} has errors`}>
              <div className="card-body">
                <h2 className="card-title">{file}</h2>
                <p>This scenario cannot load. Fix these in the content sheet:</p>
                <ul className="error-list">
                  {validation.errors.map((e, i) => (
                    <li key={i}>
                      <code>{e.path}</code>: {e.message}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ),
        )}
      </ul>
    </Frame>
  )
}
