interface Props {
  /** Who wrote it, e.g. "Mr. Hale". */
  from: string
  text: string
  /** Small heading above the reply. */
  heading?: string
}

/**
 * The reply to the student's piece, on a little parchment note. The same
 * card is used whether the AI or the pre-written fallback wrote it. The game
 * is clear elsewhere (About this game) that its characters are made up.
 */
export function ReplyCard({ from, text, heading }: Props) {
  return (
    <figure className="reply-card parchment">
      <div className="reply-card-top">
        <p className="reply-card-from">{heading ?? `From ${from}`}</p>
      </div>
      <blockquote className="reply-text">
        <p>{text}</p>
      </blockquote>
    </figure>
  )
}
