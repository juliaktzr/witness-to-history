import type { Scenario } from '../content/types'
import { evidenceGroups, shorten } from '../engine/evidence'
import type { TalkEntry } from '../engine/state'

interface Props {
  scenario: Scenario
  talkLog: TalkEntry[]
  picked: string[]
  max: number
  /** Shown when the student tries to pick one too many. */
  tooMany: boolean
  onToggle: (nodeId: string) => void
}

export function EvidencePicker({ scenario, talkLog, picked, max, tooMany, onToggle }: Props) {
  const { groups, skipped } = evidenceGroups(scenario, talkLog)
  return (
    <section className="evidence" aria-labelledby="evidence-heading">
      <h2 id="evidence-heading" className="section-heading">
        Back it up
      </h2>
      <p>Pick up to {max === 2 ? 'two' : max} things people told you. They will print as footnotes.</p>
      {groups.length === 0 ? (
        <p className="evidence-none">
          You didn't talk to anyone, so you have no evidence. You can still write, but your case will be weaker.
        </p>
      ) : (
        <div data-read-skip>
          {groups.map(({ figure, lines }) => (
            <div key={figure.id} className="evidence-group">
              <h3 className="evidence-figure">{figure.name}</h3>
              <ul className="evidence-list">
                {lines.map((l) => {
                  const on = picked.includes(l.nodeId)
                  return (
                    <li key={l.nodeId}>
                      <button
                        type="button"
                        className={`evidence-item ${on ? 'is-on' : ''}`}
                        aria-pressed={on}
                        onClick={() => onToggle(l.nodeId)}
                      >
                        <span className="evidence-check" aria-hidden="true">
                          {on ? '✓' : ''}
                        </span>
                        <span>
                          <span className="evidence-who">{figure.name}:</span> “{shorten(l.text)}”
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
      <p className="evidence-limit" aria-live="polite">
        {tooMany ? 'You can pick two. Unpick one first.' : ''}
      </p>
      <p className="evidence-note">You only have evidence from people you talked to.</p>
      {skipped.length > 0 && (
        <ul className="evidence-locked">
          {skipped.map((f) => (
            <li key={f.id}>
              <span aria-hidden="true">🔒</span> {f.name}: you didn't talk to them.
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
