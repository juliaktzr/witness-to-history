import { useId, useState } from 'react'

interface Props {
  /** Who wrote it, e.g. "Mr. Hale". */
  from: string
  text: string
  /** Small heading above the reply. */
  heading?: string
}

/**
 * The imagined reply, on a little parchment note. The "Imagined reply" tag
 * is always there, whether the AI or the pre-written fallback wrote it.
 */
export function ReplyCard({ from, text, heading }: Props) {
  const [explain, setExplain] = useState(false)
  const id = useId()
  return (
    <figure className="reply-card parchment">
      <div className="reply-card-top">
        <p className="reply-card-from">{heading ?? `From ${from}`}</p>
        <button
          type="button"
          className="reply-tag"
          aria-expanded={explain}
          aria-controls={`${id}-why`}
          onClick={() => setExplain(!explain)}
        >
          <span aria-hidden="true">✒</span> Imagined reply
        </button>
      </div>
      {explain && (
        <p id={`${id}-why`} className="reply-tag-note">
          Our characters are made up, and so are their replies. They react to what you wrote, using what that person
          would have known.
        </p>
      )}
      <blockquote className="reply-text">
        <p>{text}</p>
      </blockquote>
    </figure>
  )
}
