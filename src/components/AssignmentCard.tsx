import type { LetterAssignment } from '../content/types'

interface Props {
  assignment: LetterAssignment
  /** Wrap in a <details> so it can be folded away on small screens. */
  collapsible?: boolean
  /** Start folded (only with collapsible). */
  startCollapsed?: boolean
  className?: string
}

/** "To: … / Your task: …". Reused on the Write screen, in the journal, and on History. */
export function AssignmentCard({ assignment, collapsible, startCollapsed, className = '' }: Props) {
  const facts = (
    <dl className="assignment-facts">
      <dt>To:</dt>
      <dd>{assignment.to}</dd>
      <dt>Your task:</dt>
      <dd>{assignment.task}</dd>
    </dl>
  )
  if (collapsible) {
    return (
      <details className={`assignment-card ${className}`} open={!startCollapsed}>
        <summary className="assignment-summary">Your assignment</summary>
        {facts}
      </details>
    )
  }
  return <div className={`assignment-card ${className}`}>{facts}</div>
}
