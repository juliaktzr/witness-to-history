import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AssignmentCard } from '../components/AssignmentCard'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EvidencePicker } from '../components/EvidencePicker'
import { Frame } from '../components/Frame'
import { LetterArtifact } from '../components/LetterArtifact'
import { ReplyCard } from '../components/ReplyCard'
import { capitalize, greetingFor, noticePlace, replyName } from '../content/letters'
import type { LettersContent, Scenario } from '../content/types'
import { reasonHint, starterUsed } from '../engine/hints'
import { evidenceGroups } from '../engine/evidence'
import { getReply, writingOf } from '../engine/letterReply'
import { FillButton } from '../demo/FillButton'
import { demoMode } from '../demo/demoMode'
import { demoFill } from '../demo/fillText'
import {
  DEFAULT_SIGNOFF,
  MAX_CHARS,
  MAX_EVIDENCE,
  countedWords,
  hasWriting,
  isEmpty,
  newDraft,
  type LetterDraft,
  type LetterForm,
} from '../engine/letters'
import type { TalkEntry } from '../engine/state'

interface Props {
  scenario: Scenario & { letters: LettersContent }
  /** Null until the assignment is drawn (done on first visit, then saved). */
  draft: LetterDraft | null
  onChange: (draft: LetterDraft) => void
  talkLog: TalkEntry[]
  playerName?: string
  /** Sealed (or already sealed): go on to the vote. */
  onSealed: () => void
}

type View = 'assignment' | 'form' | 'compose' | 'reply' | 'sealed'

/** Where a returning student picks up. */
function viewFor(d: LetterDraft | null): View {
  if (!d) return 'assignment'
  if (d.sealed) return 'sealed'
  if (!d.form) return 'assignment'
  if (d.replies.length === 0) return 'compose'
  if (d.replies.length === 1) return d.revised ? 'compose' : 'reply'
  return 'reply'
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const narrow = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 40rem)').matches

/** Total characters that count toward the 1,500 cap (the sign-off is not sent, so it does not count). */
function charTotal(d: LetterDraft): number {
  return d.form === 'notice'
    ? [d.headline, d.slogan, ...d.reasons].reduce((n, s) => n + s.length, 0)
    : d.greeting.length + d.body.length
}

/**
 * Town Meeting Letters: the student gets a random assignment, picks a letter
 * or a public notice, backs it with what people told them, gets an imagined
 * reply, may revise once, then seals it before the vote.
 */
export function Write({ scenario, draft, onChange, talkLog, playerName, onSealed }: Props) {
  const letters = scenario.letters
  const [view, setView] = useState<View>(() => viewFor(draft))
  const [justOpened, setJustOpened] = useState(false)
  const [pendingForm, setPendingForm] = useState<LetterForm | null>(draft?.form ?? null)
  const [confirmSwitch, setConfirmSwitch] = useState(false)
  const [numberOpen, setNumberOpen] = useState(false)
  const [numberText, setNumberText] = useState('')
  const [numberError, setNumberError] = useState(false)
  const [hitLimit, setHitLimit] = useState(false)
  const [tooMany, setTooMany] = useState(false)
  const [sending, setSending] = useState(false)
  const [sealing, setSealing] = useState(false)
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const reasonRefs = useRef<(HTMLTextAreaElement | null)[]>([])
  const [openHint, setOpenHint] = useState<number | null>(null)

  // The random draw: once per student per scenario, saved right away so a refresh shows the same one.
  useEffect(() => {
    if (draft) return
    const pick = letters.assignments[Math.floor(Math.random() * letters.assignments.length)]
    onChange(newDraft(pick.id, pick.to))
  }, [draft, letters, onChange])

  if (!draft) return null
  const index = Math.max(0, letters.assignments.findIndex((a) => a.id === draft.assignmentId))
  const assignment = letters.assignments[index]
  const from = replyName(scenario, assignment)
  const From = capitalize(from)
  const formWord = draft.form === 'notice' ? 'notice' : 'letter'

  // A figure the student talked to, for "Remember what {figure} told me:".
  const talkedTo = evidenceGroups(scenario, talkLog).groups[0]?.figure.name ?? '[name]'

  function update(patch: Partial<LetterDraft>) {
    if (!draft) return
    let next = { ...draft, ...patch }
    const over = charTotal(next) - MAX_CHARS
    if (over > 0) {
      // Trim whatever was just typed so the total stays at the cap.
      const trimmed: Partial<LetterDraft> = {}
      for (const [k, v] of Object.entries(patch)) {
        if (typeof v === 'string') (trimmed as Record<string, string>)[k] = v.slice(0, Math.max(0, v.length - over))
        else if (Array.isArray(v) && k === 'reasons') {
          const i = v.findIndex((r, n) => r !== draft.reasons[n])
          const copy = [...v] as LetterDraft['reasons']
          if (i >= 0) copy[i] = copy[i].slice(0, Math.max(0, copy[i].length - over))
          trimmed.reasons = copy
        }
      }
      next = { ...draft, ...patch, ...trimmed }
      setHitLimit(true)
    } else {
      setHitLimit(false)
    }
    onChange(next)
  }

  /** Inserts a sentence starter at the cursor, then puts the cursor right after it. */
  function insertStarter(text: string, target: HTMLTextAreaElement | null, value: string, set: (v: string) => void) {
    const start = target?.selectionStart ?? value.length
    const end = target?.selectionEnd ?? value.length
    const before = value.slice(0, start)
    const pad = before === '' || /\s$/.test(before) ? '' : ' '
    const insert = `${pad}${text.replace(/…$/, '').trimEnd()} `
    const next = before + insert + value.slice(end)
    set(next)
    const pos = Math.min(before.length + insert.length, next.length)
    requestAnimationFrame(() => {
      target?.focus()
      target?.setSelectionRange(pos, pos)
    })
  }

  function openEnvelope() {
    if (!draft) return
    setJustOpened(!reducedMotion())
    onChange({ ...draft, opened: true })
  }

  function submitTeacherNumber(e: FormEvent) {
    e.preventDefault()
    if (!draft) return
    const n = Number(numberText.trim())
    if (!Number.isInteger(n) || n < 1 || n > letters.assignments.length) {
      setNumberError(true)
      return
    }
    setNumberError(false)
    const a = letters.assignments[n - 1]
    const old = letters.assignments[index]
    const switching = a.id !== draft.assignmentId
    onChange({
      ...draft,
      assignmentId: a.id,
      fromTeacher: true,
      opened: true,
      // Keep their writing, but a reply to the old assignment no longer fits.
      greeting: draft.greeting === greetingFor(old.to) ? greetingFor(a.to) : draft.greeting,
      replies: switching ? [] : draft.replies,
      revised: switching ? false : draft.revised,
    })
    setNumberOpen(false)
    setNumberText('')
  }

  function startWriting() {
    if (!draft || !pendingForm) return
    if (draft.form && draft.form !== pendingForm && hasWriting(draft)) {
      setConfirmSwitch(true)
      return
    }
    onChange({ ...draft, form: pendingForm })
    setView('compose')
  }

  function toggleEvidence(nodeId: string) {
    if (!draft) return
    if (draft.evidence.includes(nodeId)) {
      setTooMany(false)
      update({ evidence: draft.evidence.filter((e) => e !== nodeId) })
    } else if (draft.evidence.length >= MAX_EVIDENCE) {
      setTooMany(true)
    } else {
      setTooMany(false)
      update({ evidence: [...draft.evidence, nodeId] })
    }
  }

  async function send() {
    if (!draft || isEmpty(draft) || sending) return
    const sent = draft
    setSending(true)
    setView('reply')
    const reply = await getReply(scenario, assignment, sent)
    // Keep the first version so the reply to a revision can see what changed.
    const firstSent = sent.replies.length === 0 ? writingOf(sent) : sent.firstSent
    onChange({ ...sent, firstSent, replies: [...sent.replies, reply].slice(0, 2) })
    setSending(false)
  }

  function revise() {
    if (!draft) return
    onChange({ ...draft, revised: true })
    setView('compose')
  }

  function seal() {
    if (!draft || sealing) return
    onChange({ ...draft, sealed: true })
    setSealing(true)
    setTimeout(onSealed, reducedMotion() ? 300 : 1300)
  }

  // ---------- 1. The assignment arrives ----------
  if (view === 'assignment') {
    return (
      <Frame
        kicker="Before the meeting"
        title="A request from the town"
        step="write"
        actions={
          draft.opened ? (
            <button type="button" className="btn btn-primary" onClick={() => setView('form')}>
              Choose how to write it
            </button>
          ) : undefined
        }
      >
        <p className="lead">
          Before anyone votes, people are writing to each other and posting notices around town. The town needs someone
          to make a case.
        </p>
        {!draft.opened ? (
          <div className="envelope-stage">
            <div className="envelope" aria-hidden="true">
              <span className="envelope-flap" />
              <span className="envelope-seal">✦</span>
            </div>
            <button type="button" className="btn btn-primary" onClick={openEnvelope}>
              Open your assignment
            </button>
          </div>
        ) : (
          <>
            <div className={`assignment-reveal ${justOpened ? 'is-opening' : ''}`}>
              {justOpened && (
                <span className="seal-break" aria-hidden="true">
                  ✦
                </span>
              )}
              <AssignmentCard assignment={assignment} className="parchment" />
            </div>
            <p>
              You've been chosen to make this case. You might not agree with it. People at real town meetings had to
              understand arguments they disagreed with.
            </p>
            <div className="teacher-number">
              <button
                type="button"
                className="link-button"
                aria-expanded={numberOpen}
                onClick={() => {
                  setNumberOpen(!numberOpen)
                  setNumberError(false)
                }}
              >
                My teacher gave me a number
              </button>
              {numberOpen && (
                <form className="teacher-number-form" onSubmit={submitTeacherNumber}>
                  <label htmlFor="assignment-number">Enter your assignment number</label>
                  <div className="teacher-number-row">
                    <input
                      id="assignment-number"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={numberText}
                      onChange={(e) => setNumberText(e.target.value)}
                      aria-invalid={numberError}
                      aria-describedby={numberError ? 'assignment-number-error' : undefined}
                      autoFocus
                    />
                    <button type="submit" className="btn btn-small">
                      Use this number
                    </button>
                  </div>
                  {numberError && (
                    <p id="assignment-number-error" className="field-error" role="alert">
                      That number isn't on the list. Ask your teacher to check it.
                    </p>
                  )}
                </form>
              )}
            </div>
          </>
        )}
      </Frame>
    )
  }

  // ---------- 2. Choose your form ----------
  if (view === 'form') {
    const cards: { form: LetterForm; icon: string; name: string; text: string }[] = [
      { form: 'letter', icon: '✉️', name: 'A letter.', text: `Write directly to ${assignment.to} and build your argument step by step.` },
      {
        form: 'notice',
        icon: '📜',
        name: 'A public notice.',
        text: `Make a notice to post ${noticePlace(letters)}: a bold headline, a slogan, and your three best reasons.`,
      },
    ]
    return (
      <Frame
        kicker="Before the meeting"
        title="How do you want to make your case?"
        step="write"
        actions={
          <>
            <button type="button" className="btn" onClick={() => setView('assignment')}>
              Back
            </button>
            <button type="button" className="btn btn-primary" onClick={startWriting} disabled={!pendingForm}>
              Start writing
            </button>
          </>
        }
      >
        <p className="lead">There's no best choice. Pick the one that fits how you think.</p>
        <ul className="form-cards" role="list">
          {cards.map((c) => (
            <li key={c.form}>
              <button
                type="button"
                className={`form-card ${pendingForm === c.form ? 'is-picked' : ''}`}
                aria-pressed={pendingForm === c.form}
                onClick={() => setPendingForm(c.form)}
              >
                <span className="form-card-icon" aria-hidden="true">
                  {c.icon}
                </span>
                <span>
                  <strong>{c.name}</strong> {c.text}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <ConfirmDialog
          open={confirmSwitch}
          title="Switch forms?"
          confirmLabel="Switch"
          cancelLabel="Keep my form"
          onCancel={() => setConfirmSwitch(false)}
          onConfirm={() => {
            setConfirmSwitch(false)
            onChange({ ...draft, form: pendingForm })
            setView('compose')
          }}
        >
          <p>Switch forms? Your writing will be kept, but you may need to rework it.</p>
        </ConfirmDialog>
      </Frame>
    )
  }

  // ---------- 3. Write it ----------
  if (view === 'compose') {
    const words = countedWords(draft)
    const aim = draft.form === 'notice' ? '30 to 100' : '60 to 150'
    const revising = draft.revised && draft.replies.length === 1
    const sendLabel = revising ? 'Send my revision' : assignment.direct ? `Send it to ${from}` : 'Send it'
    const empty = isEmpty(draft)
    const letterStarters = [
      'I am writing because…',
      'You may think… but…',
      `Remember what ${talkedTo} told me:`,
      'If you do this, …',
      'I ask you to…',
    ]
    const noticeStarters = ['Because…', 'Ask yourself…', `${talkedTo} says…`]
    // Demo mode (?demo): prewritten text for this assignment. When revising, the body
    // (or a notice's last reason) gets one added line instead of being replaced.
    const fill = demoFill(scenario.id, assignment)
    const withRevise = (v: string) => (v.includes(fill.revise) ? v : `${v.trimEnd()}${v.trim() ? ' ' : ''}${fill.revise}`)
    const fillBody = () => update({ body: revising ? withRevise(draft.body) : fill.body })
    const fillReason = (i: number) => {
      const reasons = [...draft.reasons] as LetterDraft['reasons']
      reasons[i] = revising && i === 2 ? withRevise(reasons[i]) : revising ? reasons[i] || fill.reasons[i] : fill.reasons[i]
      update({ reasons })
    }
    const fillAll = () =>
      draft.form === 'notice'
        ? update({
            headline: revising ? draft.headline || fill.headline : fill.headline,
            slogan: revising ? draft.slogan || fill.slogan : fill.slogan,
            reasons: revising
              ? ([draft.reasons[0] || fill.reasons[0], draft.reasons[1] || fill.reasons[1], withRevise(draft.reasons[2])] as LetterDraft['reasons'])
              : fill.reasons,
          })
        : update({
            greeting: draft.greeting || greetingFor(assignment.to),
            body: revising ? withRevise(draft.body) : fill.body,
            signoff: draft.signoff || DEFAULT_SIGNOFF,
          })
    return (
      <Frame
        kicker="Before the meeting"
        title={draft.form === 'notice' ? 'Make your public notice' : 'Write your letter'}
        step="write"
        actions={
          <>
            <button type="button" className="btn" onClick={() => setView('form')}>
              Back
            </button>
            <button type="button" className="btn btn-primary" onClick={send} disabled={empty} aria-describedby={empty ? 'send-hint' : undefined}>
              {sendLabel}
            </button>
            {empty && (
              <p id="send-hint" className="actions-note">
                Write something first.
              </p>
            )}
          </>
        }
      >
        <AssignmentCard assignment={assignment} collapsible startCollapsed={narrow()} className="parchment" />

        {revising && draft.replies[0] && (
          <details className="first-reply">
            <summary>What {from} said</summary>
            <ReplyCard from={from} text={draft.replies[0].text} />
          </details>
        )}

        {demoMode && (
          <div className="demo-fill-all">
            <FillButton onFill={fillAll} what={`the whole ${formWord}`} label={revising ? 'Fill in a revision' : 'Fill in everything'} />
          </div>
        )}

        {draft.form === 'letter' ? (
          <div className="compose">
            <label className="field-label" htmlFor="letter-greeting">
              Greeting
            </label>
            <FillButton onFill={() => update({ greeting: greetingFor(assignment.to) })} what="the greeting" />
            <input id="letter-greeting" type="text" value={draft.greeting} onChange={(e) => update({ greeting: e.target.value })} />
            <label className="field-label" htmlFor="letter-body">
              Your letter
            </label>
            <FillButton onFill={fillBody} what={revising ? 'a revision line' : 'the letter'} label={revising ? 'Add a revision' : 'Fill in'} />
            <div className="starters" role="group" aria-label="Sentence starters">
              {letterStarters.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="starter"
                  aria-label={`Insert: ${s}`}
                  disabled={starterUsed(s, draft.body)}
                  title={starterUsed(s, draft.body) ? 'Already used. Delete it from your letter to use it again.' : undefined}
                  onClick={() => insertStarter(s, bodyRef.current, draft.body, (v) => update({ body: v }))}
                >
                  {s}
                </button>
              ))}
            </div>
            <textarea
              id="letter-body"
              ref={bodyRef}
              rows={9}
              value={draft.body}
              onChange={(e) => update({ body: e.target.value })}
              aria-describedby="word-count"
            />
            <label className="field-label" htmlFor="letter-signoff">
              Sign-off
            </label>
            <FillButton onFill={() => update({ signoff: DEFAULT_SIGNOFF })} what="the sign-off" />
            <input id="letter-signoff" type="text" value={draft.signoff} onChange={(e) => update({ signoff: e.target.value })} />
            {playerName && <p className="signoff-name">{playerName}</p>}
          </div>
        ) : (
          <div className="compose">
            <label className="field-label" htmlFor="notice-headline">
              Headline
            </label>
            <FillButton onFill={() => update({ headline: fill.headline })} what="the headline" />
            <input
              id="notice-headline"
              type="text"
              maxLength={60}
              placeholder="Example: NEIGHBORS, HOLD FIRM!"
              value={draft.headline}
              onChange={(e) => update({ headline: e.target.value })}
            />
            <label className="field-label" htmlFor="notice-slogan">
              Slogan
            </label>
            <FillButton onFill={() => update({ slogan: fill.slogan })} what="the slogan" />
            <input
              id="notice-slogan"
              type="text"
              placeholder="A short line people will remember"
              value={draft.slogan}
              onChange={(e) => update({ slogan: e.target.value })}
            />
            {draft.reasons.map((r, i) => (
              <div key={i} className="reason-field">
                <label className="field-label" htmlFor={`notice-reason-${i}`}>
                  Reason {i + 1}
                </label>
                <FillButton
                  onFill={() => fillReason(i)}
                  what={`reason ${i + 1}`}
                  label={revising && i === 2 ? 'Add a revision' : 'Fill in'}
                />
                <div className="starters" role="group" aria-label={`Sentence starters for reason ${i + 1}`}>
                  {noticeStarters.map((s) => {
                    const used = noticeStarters.some((x) => starterUsed(x, r))
                    return (
                      <button
                        key={s}
                        type="button"
                        className="starter"
                        aria-label={`Insert into reason ${i + 1}: ${s}`}
                        disabled={used}
                        title={used ? 'This reason already has a starter. Delete it to pick a different one.' : undefined}
                        onClick={() =>
                          insertStarter(s, reasonRefs.current[i], r, (v) => {
                            const reasons = [...draft.reasons] as LetterDraft['reasons']
                            reasons[i] = v
                            update({ reasons })
                          })
                        }
                      >
                        {s}
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    className="starter starter-hint"
                    aria-expanded={openHint === i}
                    aria-controls={`notice-hint-${i}`}
                    onClick={() => setOpenHint(openHint === i ? null : i)}
                  >
                    <span aria-hidden="true">💡</span> {openHint === i ? 'Hide hint' : 'Hint'}
                  </button>
                </div>
                {openHint === i && (
                  <p id={`notice-hint-${i}`} className="reason-hint" role="status">
                    {reasonHint(scenario, talkLog, i)}
                  </p>
                )}
                <textarea
                  id={`notice-reason-${i}`}
                  ref={(el) => {
                    reasonRefs.current[i] = el
                  }}
                  rows={2}
                  value={r}
                  onChange={(e) => {
                    const reasons = [...draft.reasons] as LetterDraft['reasons']
                    reasons[i] = e.target.value
                    update({ reasons })
                  }}
                />
              </div>
            ))}
          </div>
        )}
        <p id="word-count" className="word-count">
          {words} {words === 1 ? 'word' : 'words'}. Aim for {aim}.
        </p>
        {hitLimit && (
          <p className="field-error" role="status">
            That's the limit. Try cutting a sentence.
          </p>
        )}

        <EvidencePicker
          scenario={scenario}
          talkLog={talkLog}
          picked={draft.evidence}
          max={MAX_EVIDENCE}
          tooMany={tooMany}
          onToggle={toggleEvidence}
        />
      </Frame>
    )
  }

  // ---------- 4. The reply ----------
  if (view === 'reply') {
    const latest = draft.replies[draft.replies.length - 1]
    const canRevise = !draft.revised && draft.replies.length === 1
    return (
      <Frame
        kicker="Before the meeting"
        title={sending ? 'Your piece is on its way' : `${From} replies`}
        step="write"
        actions={
          sending ? undefined : (
            <>
              {canRevise && (
                <button type="button" className="btn" onClick={revise} disabled={sealing}>
                  Revise my {formWord}
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={seal} disabled={sealing}>
                Seal it and go to the vote
              </button>
            </>
          )
        }
      >
        <div aria-live="polite">
          {sending || !latest ? (
            <div className="reading-wait">
              <span className="quill" aria-hidden="true">
                🪶
              </span>
              <p>{From} is reading…</p>
              {/* Shown only if the reply takes a while, so a long wait still feels alive. */}
              <p className="reading-wait-more muted">…and thinking over what you wrote.</p>
            </div>
          ) : (
            <ReplyCard from={from} text={latest.text} />
          )}
        </div>
        {sealing && (
          <div className="seal-stamp" role="status">
            <span className="seal-stamp-wax" aria-hidden="true">
              ✦
            </span>
            <span>Sealed!</span>
          </div>
        )}
      </Frame>
    )
  }

  // ---------- Sealed: read-only ----------
  return (
    <Frame
      kicker="Before the meeting"
      title={draft.form === 'notice' ? 'Your sealed public notice' : 'Your sealed letter'}
      step="write"
      actions={
        <button type="button" className="btn btn-primary" onClick={onSealed}>
          Go to the vote
        </button>
      }
    >
      <p className="lead">Your {draft.form === 'notice' ? 'notice' : 'letter'} is sealed. You can read it here, but not change it.</p>
      <AssignmentCard assignment={assignment} className="parchment" />
      <LetterArtifact scenario={scenario} assignment={assignment} draft={draft} playerName={playerName} />
    </Frame>
  )
}
