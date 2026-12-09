import { demoMode } from './demoMode'

interface Props {
  onFill: () => void
  /** What gets filled, for screen readers: "Fill in the letter". */
  what: string
  label?: string
}

/** Demo mode only: a small button that fills a writing field with prewritten text. Renders nothing otherwise. */
export function FillButton({ onFill, what, label = 'Fill in' }: Props) {
  if (!demoMode) return null
  return (
    <button type="button" className="demo-fill" onClick={onFill} aria-label={`${label}: ${what}`}>
      <span aria-hidden="true">✎</span> {label}
    </button>
  )
}
