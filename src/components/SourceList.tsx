import { isPlaceholder, type Scenario } from '../content/types'
import { useOpenSource } from './SourceViewerContext'

interface Props {
  ids: string[]
  scenario: Scenario
}

/**
 * Library catalog titles can be very long ("Andrew Carnegie, three-quarter
 * length portrait, seated, facing slightly left"). Show a short form on the
 * page: drop a trailing parenthetical, then keep the part before the first
 * comma. The full title is still in the source panel and the tooltip.
 */
export function shortSourceTitle(title: string): string {
  let t = title.trim()
  if (t.length > 48) t = t.replace(/\s*\([^)]*\)\s*$/, '')
  if (t.length > 48 && t.includes(',')) t = t.slice(0, t.indexOf(','))
  return t
}

/** "Based on" list under a text block. Each name opens the source panel. */
export function SourceList({ ids, scenario }: Props) {
  const openSource = useOpenSource()
  if (ids.length === 0) return null
  return (
    <div className="sources">
      <span className="sources-label">Based on</span>
      <ul className="sources-list">
        {ids.map((id) => {
          const src = scenario.sources[id]
          const title = src && !isPlaceholder(src.title) ? src.title : id
          const short = shortSourceTitle(title)
          return (
            <li key={id}>
              <button type="button" className="link-button" onClick={() => openSource(id)} title={short !== title ? title : undefined}>
                {short}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
