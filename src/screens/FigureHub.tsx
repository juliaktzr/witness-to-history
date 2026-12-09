import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ContentImage } from '../components/ContentImage'
import { ContentText } from '../components/ContentText'
import { Frame } from '../components/Frame'
import { TownMap } from '../components/TownMap'
import { isPlaceholder } from '../content/types'
import type { Scenario } from '../content/types'
import type { AvatarPrefs } from '../engine/avatarPrefs'

interface Props {
  scenario: Scenario
  visited: string[]
  avatarPlace: string | null
  avatarPrefs: AvatarPrefs
  /** True for one render right after the last figure is visited, so this screen can celebrate it once. */
  celebrate: boolean
  onCelebrationDone: () => void
  onMoveAvatar: (placeId: string) => void
  onOpenFigure: (figureId: string) => void
  onDecide: () => void
}

/** A handful of little bursting dots, purely decorative, honoring reduced-motion via CSS. */
const CONFETTI_DOTS = [0, 1, 2, 3, 4, 5]

/** "Meeting house" -> "the meeting house"; "Mr. Hale's shop" stays as written. */
function placePhrase(label: string): string {
  const words = label.trim().split(/\s+/)
  const properNoun = words.slice(1).some((w) => /^[A-Z]/.test(w)) || /^[A-Z][a-z]*\./.test(words[0])
  return properNoun ? label : `the ${label.charAt(0).toLowerCase()}${label.slice(1)}`
}

export function FigureHub({
  scenario,
  visited,
  avatarPlace,
  avatarPrefs,
  celebrate,
  onCelebrationDone,
  onMoveAvatar,
  onOpenFigure,
  onDecide,
}: Props) {
  /** Figure to open once the character finishes walking. */
  const pending = useRef<{ figureId: string; placeId: string } | null>(null)
  const allVisited = scenario.figures.every((f) => visited.includes(f.id))
  const notMet = scenario.figures.filter((f) => !visited.includes(f.id))
  const [confirmSkip, setConfirmSkip] = useState(false)
  // Name the real next step: scenarios with letters go to the Write step first.
  const nextLabel = scenario.letters ? 'Next: make your case' : 'Go to the town decision'
  const listNames = (names: string[]) =>
    names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
  const map = scenario.map && scenario.map.places.length > 0 ? scenario.map : undefined

  useEffect(() => {
    if (!celebrate) return
    const t = setTimeout(onCelebrationDone, 900)
    return () => clearTimeout(t)
  }, [celebrate, onCelebrationDone])
  const here = map?.places.find((p) => p.id === (avatarPlace ?? map.here))
  const unplaced = map ? scenario.figures.filter((f) => !f.place || !map.places.some((p) => p.id === f.place)) : scenario.figures

  // If the figure has a spot on the map and the student is not already there,
  // walk the character over first. TownMap calls onArrive when the walk ends.
  function handleOpenFigure(figureId: string, placeId?: string) {
    if (map && placeId && map.places.some((p) => p.id === placeId) && placeId !== avatarPlace) {
      pending.current = { figureId, placeId }
      onMoveAvatar(placeId)
    } else {
      pending.current = null
      onOpenFigure(figureId)
    }
  }

  function handleArrive(placeId: string) {
    const p = pending.current
    if (p && p.placeId === placeId) {
      pending.current = null
      onOpenFigure(p.figureId)
    }
  }

  return (
    <Frame
      kicker={`${scenario.location}, ${scenario.year}`}
      title="Who do you want to talk to?"
      step="people"
      actions={
        // Nothing to skip to until the student has met at least one person.
        visited.length === 0 ? undefined : allVisited ? (
          <button type="button" className="btn btn-primary" onClick={onDecide}>
            {nextLabel}
          </button>
        ) : (
          <button type="button" className="btn" onClick={() => setConfirmSkip(true)}>
            Move on without meeting everyone
          </button>
        )
      }
    >
      <ConfirmDialog
        open={confirmSkip}
        title="Move on without meeting everyone?"
        confirmLabel="Move on"
        cancelLabel="Keep talking"
        onConfirm={() => {
          setConfirmSkip(false)
          onDecide()
        }}
        onCancel={() => setConfirmSkip(false)}
      >
        <p>
          You haven't heard from {listNames(notMet.map((f) => f.name))} yet. What they know could change your mind. You can still come back to
          the people from the steps at the top.
        </p>
      </ConfirmDialog>
      <p className="lead">Talk to each person to learn what they know and what worries them.</p>
      <p className={`quest-progress ${celebrate ? 'is-celebrating' : ''}`} aria-live="polite">
        <span className={`quest-progress-bar ${celebrate ? 'btn-pop' : ''}`} aria-hidden="true">
          <span
            className="quest-progress-fill"
            style={{ width: `${scenario.figures.length ? (visited.length / scenario.figures.length) * 100 : 0}%` }}
          />
        </span>
        {visited.length} of {scenario.figures.length} people met
        {celebrate && CONFETTI_DOTS.map((i) => <span key={i} className="confetti-dot" aria-hidden="true" />)}
      </p>
      {map && (
        <>
          {here && (
            <p className="muted">
              You are at {isPlaceholder(here.label) ? 'a place with no name yet' : placePhrase(here.label)}. Pick a person and your character will walk over.
            </p>
          )}
          <TownMap
            map={map}
            figures={scenario.figures}
            visited={visited}
            avatarPlace={avatarPlace}
            avatarPrefs={avatarPrefs}
            onArrive={handleArrive}
            onOpenFigure={handleOpenFigure}
            era={scenario.year >= 1850 ? 'industrial' : 'colonial'}
            caption={`${scenario.location} · ${scenario.year}`}
          />
          {unplaced.length > 0 && <p className="fine-print">Not on the map yet: {unplaced.map((f) => f.name).join(', ')}.</p>}
          <h2 className="section-heading">Everyone in town</h2>
        </>
      )}
      <ul className="card-list figure-list">
        {scenario.figures.map((f, i) => {
          const done = visited.includes(f.id)
          return (
            <li key={f.id} className={`card figure-card stagger ${done ? 'is-done' : ''}`} style={{ '--i': i } as React.CSSProperties}>
              <div className="figure-medallion">
                <ContentImage image={f.portrait} label={`portrait of ${f.name}`} className="portrait" />
              </div>
              <div className="card-body">
                <h2 className="card-title">
                  {f.name}
                  {done && <span className="badge"> Talked</span>}
                </h2>
                <ContentText value={f.role} label="role" className="muted" />
                <button type="button" className="btn btn-primary" onClick={() => handleOpenFigure(f.id, f.place)}>
                  {done ? `Talk to ${f.name} again` : `Talk to ${f.name}`}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </Frame>
  )
}
