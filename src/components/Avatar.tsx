import { useId } from 'react'
import type { AvatarPrefs, Expression, Pose } from '../engine/avatarPrefs'

interface Props {
  prefs: AvatarPrefs
  /** Set for the one place this icon is meaningful on its own (the picker preview). */
  title?: string
  /** Arm pose for stickers. Defaults to standing. */
  pose?: Pose
  /** Overrides the saved expression (stickers). */
  expression?: Expression
  /** 'head' frames head and shoulders (tiles, header chip); 'bust' frames down to the waist. */
  crop?: 'full' | 'bust' | 'head'
}

const INK = '#2a1c12'
const LINEN = '#f4ecd9'
const LINEN_SHADE = '#d9ccb0'
const BRASS = '#d9b45a'
const SHOE = '#2e2117'

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16)
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v + amount)))
  const r = ch(n >> 16)
  const g = ch((n >> 8) & 255)
  const b = ch(n & 255)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

/** Light hair colors need darker brows and strand lines to read. */
function isLight(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150
}

const VIEWBOX = { full: '0 0 24 32', bust: '2 -0.8 20 24', head: '3.5 -0.8 17 16' }

/** Shoulder pivots, and how far each pose swings each arm (degrees, SVG clockwise). */
const BACK_SHOULDER = '5.9 13.8'
const FRONT_SHOULDER = '18.1 13.8'
const POSE_ANGLES: Record<Pose, { back: number; front: number }> = {
  stand: { back: 0, front: 0 },
  wave: { back: 0, front: -150 },
  cheer: { back: 150, front: -150 },
  think: { back: 0, front: 124 },
}

function Eye({ cx, expression, id }: { cx: number; expression: Expression; id: string }) {
  const wide = expression === 'wonder'
  const ry = wide ? 1.0 : 0.9
  const cy = 6.65
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="0.82" ry={ry} fill="#fffdf7" />
      <circle cx={cx + 0.08} cy={cy + 0.08} r="0.6" fill={`url(#${id}-iris)`} />
      <circle cx={cx + 0.08} cy={cy + 0.1} r="0.3" fill="#120c07" />
      <circle cx={cx + 0.32} cy={cy - 0.2} r="0.2" fill="#fff" />
      <circle cx={cx - 0.18} cy={cy + 0.36} r="0.09" fill="#fff" opacity="0.85" />
      {/* upper lid line */}
      <path
        d={`M${cx - 0.88} ${cy - 0.05} Q${cx} ${cy - ry - 0.35} ${cx + 0.9} ${cy - 0.1}`}
        fill="none"
        stroke={INK}
        strokeWidth="0.34"
        strokeLinecap="round"
      />
      {expression === 'determined' && (
        // heavier, lowered lids
        <path d={`M${cx - 0.9} ${cy - 0.2} Q${cx} ${cy - 0.75} ${cx + 0.9} ${cy - 0.2} L${cx + 0.9} ${cy - 1.2} L${cx - 0.9} ${cy - 1.2} Z`} fill={`url(#${id}-skin)`} />
      )}
      {expression === 'calm' && (
        <path d={`M${cx - 0.9} ${cy - 0.05} Q${cx} ${cy - 0.5} ${cx + 0.9} ${cy - 0.05} L${cx + 0.9} ${cy - 1.2} L${cx - 0.9} ${cy - 1.2} Z`} fill={`url(#${id}-skin)`} />
      )}
    </g>
  )
}

function Face({ expression, browColor, skin, id }: { expression: Expression; browColor: string; skin: string; id: string }) {
  const lift = expression === 'wonder' ? -0.45 : 0
  const brows =
    expression === 'determined' ? (
      <>
        <path d="M9.4 5.05 Q10.4 5.2 11.3 5.75" />
        <path d="M12.7 5.75 Q13.6 5.2 14.6 5.05" />
      </>
    ) : (
      <>
        <path d={`M9.5 ${5.45 + lift} Q10.4 ${4.85 + lift} 11.3 ${5.3 + lift}`} />
        <path d={`M12.7 ${5.3 + lift} Q13.6 ${4.85 + lift} 14.5 ${5.45 + lift}`} />
      </>
    )
  const lip = shade(skin, -60)
  let mouth
  switch (expression) {
    case 'grin':
      mouth = (
        <>
          <path d="M10.3 8.25 Q12 10.6 13.7 8.25 Q12 8.75 10.3 8.25 Z" fill="#6b1d14" stroke={INK} strokeWidth="0.3" strokeLinejoin="round" />
          <path d="M10.75 8.45 Q12 8.85 13.25 8.45 L13.1 8.8 Q12 9.05 10.9 8.8 Z" fill="#fff" />
          <path d="M11.2 9.55 Q12 9.95 12.8 9.55" fill="none" stroke="#d9665a" strokeWidth="0.35" strokeLinecap="round" />
        </>
      )
      break
    case 'calm':
      mouth = <path d="M10.9 8.75 Q12 9.15 13.1 8.75" fill="none" stroke={lip} strokeWidth="0.42" strokeLinecap="round" />
      break
    case 'wonder':
      mouth = (
        <>
          <ellipse cx="12" cy="8.95" rx="0.55" ry="0.7" fill="#6b1d14" stroke={INK} strokeWidth="0.28" />
          <ellipse cx="12" cy="9.25" rx="0.3" ry="0.22" fill="#d9665a" />
        </>
      )
      break
    case 'determined':
      mouth = <path d="M10.85 8.85 Q12 9.0 13.15 8.55" fill="none" stroke={lip} strokeWidth="0.48" strokeLinecap="round" />
      break
    default:
      mouth = (
        <>
          <path d="M10.6 8.4 Q12 9.75 13.4 8.4" fill="none" stroke={lip} strokeWidth="0.44" strokeLinecap="round" />
          <path d="M10.45 8.25 Q10.5 8.45 10.7 8.5 M13.55 8.25 Q13.5 8.45 13.3 8.5" fill="none" stroke={lip} strokeWidth="0.25" strokeLinecap="round" />
        </>
      )
  }
  return (
    <g>
      <Eye cx={10.35} expression={expression} id={id} />
      <Eye cx={13.65} expression={expression} id={id} />
      <g fill="none" stroke={browColor} strokeWidth="0.48" strokeLinecap="round">
        {brows}
      </g>
      {/* nose: a soft shadow and a glint */}
      <path d="M12.15 7.25 Q12.6 7.75 12.05 8.0" fill="none" stroke={shade(skin, -55)} strokeWidth="0.28" strokeLinecap="round" opacity="0.75" />
      <circle cx="11.85" cy="7.55" r="0.14" fill="#fff" opacity="0.5" />
      {mouth}
    </g>
  )
}

/**
 * The student's character, drawn in a soft "cozy game" style: rounded shapes,
 * gentle gradient shading, highlights on hair and buttons, and period
 * clothes with cuffs, lapels, stockings, and buckled shoes. Pure SVG, so it
 * scales cleanly and costs nothing. Legs and arms carry class names so CSS
 * can swing them while walking; poses rotate an outer group so the two never
 * fight over the same transform.
 */
export function Avatar({ prefs, title, pose = 'stand', expression, crop = 'full' }: Props) {
  const { skin, coat, hair, hairColor, hat, outfit, accessory, freckles } = prefs
  const id = `av${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const face = expression ?? prefs.expression
  const coatDark = shade(coat, -38)
  const coatLight = shade(coat, 30)
  const vest = shade(coat, 72)
  const skinDark = shade(skin, -40)
  const hairDark = shade(hairColor, -35)
  const hairLight = shade(hairColor, isLight(hairColor) ? 25 : 60)
  const brow = shade(hairColor, isLight(hairColor) ? -80 : -25)
  const strand = isLight(hairColor) ? shade(hairColor, -55) : shade(hairColor, -30)
  const angles = POSE_ANGLES[pose]
  const legColor = outfit === 'waistcoat' ? shade(coat, -50) : coatDark
  const gown = outfit === 'gown'

  const arm = (side: 'l' | 'r') => {
    const x = side === 'l' ? 4.6 : 16.8
    const shirtSleeve = outfit === 'waistcoat'
    return (
      <g transform={`rotate(${side === 'l' ? angles.back : angles.front} ${side === 'l' ? BACK_SHOULDER : FRONT_SHOULDER})`}>
        <g className={`avatar-arm avatar-arm-${side}`}>
          {/* tapered sleeve */}
          <path
            d={`M${x + 0.1} 13.9 Q${x + 1.3} 12.7 ${x + 2.5} 13.9 L${x + 2.35} 20.3 Q${x + 1.3} 20.7 ${x + 0.25} 20.3 Z`}
            fill={shirtSleeve ? LINEN : `url(#${id}-coat)`}
            stroke={INK}
            strokeWidth="0.38"
            strokeLinejoin="round"
          />
          {/* fold lines */}
          <path d={`M${x + 0.7} 16.4 Q${x + 1.4} 16.9 ${x + 2.0} 16.5 M${x + 0.6} 18.2 Q${x + 1.3} 18.6 ${x + 1.9} 18.3`} fill="none" stroke={shirtSleeve ? LINEN_SHADE : coatDark} strokeWidth="0.22" strokeLinecap="round" />
          {/* cuff: a turned-back coat cuff, a gown's linen ruffle, or a gathered shirt cuff */}
          {outfit === 'gown' ? (
            <path d={`M${x - 0.05} 18.9 q0.45 0.7 0.9 0 q0.45 0.7 0.9 0 q0.45 0.7 0.9 0 L${x + 2.6} 18.5 L${x} 18.5 Z`} fill={LINEN} stroke={INK} strokeWidth="0.22" />
          ) : (
            <rect x={x - 0.05} y="19.1" width="2.7" height="1.35" rx="0.45" fill={shirtSleeve ? LINEN_SHADE : vest} stroke={INK} strokeWidth="0.3" />
          )}
          {/* hand with a thumb */}
          <path d={`M${x + 0.15} 20.7 Q${x + 0.05} 22.75 ${x + 1.3} 22.8 Q${x + 2.55} 22.75 ${x + 2.45} 20.7 Z`} fill={`url(#${id}-skin)`} stroke={INK} strokeWidth="0.34" strokeLinejoin="round" />
          <path d={`M${side === 'l' ? x + 2.2 : x + 0.4} 21.1 q${side === 'l' ? 0.55 : -0.55} 0.35 ${side === 'l' ? 0.05 : -0.05} 0.95`} fill="none" stroke={skinDark} strokeWidth="0.22" strokeLinecap="round" />
        </g>
      </g>
    )
  }

  const leg = (side: 'l' | 'r') => {
    const x = side === 'l' ? 8.4 : 12.6
    return (
      <g className={`avatar-leg avatar-leg-${side}`}>
        {/* breeches to the knee */}
        <path d={`M${x} 21.4 H${x + 3} L${x + 2.85} 25.1 H${x + 0.15} Z`} fill={legColor} stroke={INK} strokeWidth="0.34" strokeLinejoin="round" />
        <rect x={x + 0.1} y="24.7" width="2.8" height="0.6" rx="0.25" fill={shade(legColor, -18)} />
        <circle cx={x + (side === 'l' ? 0.55 : 2.45)} cy="25" r="0.22" fill={BRASS} />
        {/* stockings */}
        <path d={`M${x + 0.2} 25.3 H${x + 2.8} L${x + 2.6} 28.5 H${x + 0.4} Z`} fill={LINEN} stroke={INK} strokeWidth="0.3" />
        <path d={`M${x + 2.2} 25.6 L${x + 2.1} 28.3`} stroke={LINEN_SHADE} strokeWidth="0.35" />
        {/* buckled shoe */}
        <path
          d={side === 'l' ? `M${x + 0.3} 28.3 H${x + 2.7} L${x + 2.8} 29.9 H${x - 0.6} Q${x - 0.7} 28.9 ${x + 0.3} 28.3 Z` : `M${x + 0.3} 28.3 H${x + 2.7} Q${x + 3.7} 28.9 ${x + 3.6} 29.9 H${x + 0.2} Z`}
          fill={SHOE}
          stroke={INK}
          strokeWidth="0.3"
          strokeLinejoin="round"
        />
        <rect x={x + 0.95} y="28.45" width="1.1" height="0.75" rx="0.15" fill="none" stroke={BRASS} strokeWidth="0.28" />
        <path d={`M${x - 0.2} 29.55 H${x + 2.6}`} stroke="#5a4636" strokeWidth="0.2" opacity="0.8" />
      </g>
    )
  }

  // Hair that sits behind the head (drawn before the head).
  const hairBack = () => {
    switch (hair) {
      case 'long':
        return (
          <path
            d="M7.2 6.6 C6.6 2.4, 17.4 2.4, 16.8 6.6 L17.2 11.6 Q17.6 13.4 16.3 13.6 Q15.8 12.8 15.2 13.3 Q14.9 11.2 14.8 9.6 L9.2 9.6 Q9.1 11.2 8.8 13.3 Q8.2 12.8 7.7 13.6 Q6.4 13.4 6.8 11.6 Z"
            fill={`url(#${id}-hair)`}
            stroke={INK}
            strokeWidth="0.32"
            strokeLinejoin="round"
          />
        )
      case 'tied':
      case 'rolled':
        return (
          <g>
            <path d="M10.6 9.4 Q12 13.2 13.4 9.4 Z" fill={hairDark} stroke={INK} strokeWidth="0.28" />
            {/* black silk ribbon bow at the nape */}
            <path d="M12 10.3 L10.2 9.5 L10.4 11.1 Z M12 10.3 L13.8 9.5 L13.6 11.1 Z" fill="#1d1510" stroke={INK} strokeWidth="0.2" />
          </g>
        )
      case 'braid':
        return <path d="M7.4 6.6 C6.9 2.6, 17.1 2.6, 16.6 6.6 L16.2 9.4 L7.8 9.4 Z" fill={hairDark} stroke={INK} strokeWidth="0.3" />
      case 'curly':
        return (
          <g fill={`url(#${id}-hair)`} stroke={INK} strokeWidth="0.3">
            <circle cx="7.4" cy="7.6" r="1.45" />
            <circle cx="16.6" cy="7.6" r="1.45" />
            <circle cx="7.9" cy="9.3" r="1.2" />
            <circle cx="16.1" cy="9.3" r="1.2" />
          </g>
        )
      default:
        return null
    }
  }

  // Hair on top of the head.
  const hairFront = () => {
    if (hair === 'curly') {
      const curls: [number, number, number][] = [
        [8.4, 4.6, 1.55],
        [9.9, 3.0, 1.6],
        [12, 2.3, 1.7],
        [14.1, 3.0, 1.6],
        [15.6, 4.6, 1.55],
        [11.0, 4.3, 1.1],
        [13.1, 4.3, 1.1],
      ]
      return (
        <g>
          <g fill="none" stroke={INK} strokeWidth="0.6">
            {curls.map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} />
            ))}
          </g>
          <g fill={`url(#${id}-hair)`}>
            {curls.map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} />
            ))}
          </g>
          <g fill="none" stroke={strand} strokeWidth="0.22" strokeLinecap="round">
            {curls.slice(0, 5).map(([cx, cy], i) => (
              <path key={i} d={`M${cx - 0.6} ${cy + 0.3} q0.6 -0.9 1.1 0`} />
            ))}
          </g>
          <g fill={hairLight} opacity="0.7">
            <circle cx="9.5" cy="2.5" r="0.35" />
            <circle cx="11.6" cy="1.7" r="0.35" />
            <circle cx="13.7" cy="2.5" r="0.3" />
          </g>
        </g>
      )
    }
    const slick = hair === 'tied' || hair === 'bun' || hair === 'rolled' || hair === 'braid'
    const cap = slick
      ? 'M7.4 6.9 C7.1 3.1, 9.4 1.6, 12 1.6 C14.6 1.6, 16.9 3.1, 16.6 6.9 C16.2 4.9, 14.4 3.9, 12 3.9 C9.6 3.9, 7.8 4.9, 7.4 6.9 Z'
      : // side-swept fringe with separate locks
        'M7.3 7.1 C6.9 3.1, 9.3 1.5, 12.1 1.5 C14.9 1.5, 17.1 3.2, 16.7 7.1 C16.4 6.0, 16.0 5.3, 15.4 4.9 C14.7 5.6, 13.4 5.7, 12.6 4.6 C11.5 5.7, 9.6 5.9, 8.8 5.0 C8.1 5.6, 7.6 6.2, 7.3 7.1 Z'
    return (
      <g>
        <path d={cap} fill={`url(#${id}-hair)`} stroke={INK} strokeWidth="0.4" strokeLinejoin="round" />
        {slick ? (
          <path d="M9 3.2 Q12 2.4 15 3.2 M8.4 4.6 Q12 3.3 15.6 4.6" fill="none" stroke={strand} strokeWidth="0.22" strokeLinecap="round" />
        ) : (
          <path d="M9.6 2.5 Q10.6 3.5 10.3 5.0 M12.7 2.1 Q13.5 3.3 13.4 4.8 M14.6 2.6 Q15.6 3.6 15.6 5.0" fill="none" stroke={strand} strokeWidth="0.22" strokeLinecap="round" />
        )}
        {/* shine */}
        <path d="M9.2 2.75 Q11.4 1.75 13.8 2.35" fill="none" stroke={hairLight} strokeWidth="0.45" strokeLinecap="round" opacity="0.75" />
        {hair === 'short' && (
          <g fill={`url(#${id}-hair)`} stroke={INK} strokeWidth="0.28">
            <path d="M7.35 6.5 L7.9 6.5 L7.8 8.0 L7.45 8.0 Z" />
            <path d="M16.65 6.5 L16.1 6.5 L16.2 8.0 L16.55 8.0 Z" />
          </g>
        )}
        {hair === 'long' && <path d="M12.1 1.7 Q11.9 2.8 12.3 3.9" fill="none" stroke={strand} strokeWidth="0.25" />}
        {hair === 'bun' && (
          <g>
            <circle cx="12" cy="1.4" r="1.75" fill={`url(#${id}-hair)`} stroke={INK} strokeWidth="0.35" />
            <path d="M11 1.2 Q12 0.2 13 1.2 Q12.4 2.2 11.6 1.6" fill="none" stroke={strand} strokeWidth="0.22" strokeLinecap="round" />
            <path d="M11.2 0.5 Q12 0.1 12.8 0.5" fill="none" stroke={hairLight} strokeWidth="0.3" strokeLinecap="round" opacity="0.8" />
          </g>
        )}
        {hair === 'rolled' && (
          <g fill={`url(#${id}-hair)`} stroke={INK} strokeWidth="0.28">
            {[5.7, 7.1].map((y) => (
              <g key={y}>
                <rect x="6.5" y={y - 0.6} width="2.1" height="1.2" rx="0.6" />
                <rect x="15.4" y={y - 0.6} width="2.1" height="1.2" rx="0.6" />
              </g>
            ))}
            <path d="M6.9 5.4 h1.3 M15.8 5.4 h1.3 M6.9 6.8 h1.3 M15.8 6.8 h1.3" stroke={hairLight} strokeWidth="0.22" opacity="0.8" />
          </g>
        )}
        {hair === 'braid' && (
          <g>
            {[8.6, 10.0, 11.4, 12.8, 14.2].map((y, i) => (
              <g key={y}>
                <ellipse cx={7.95 - i * 0.12} cy={y} rx="0.95" ry="0.82" fill={`url(#${id}-hair)`} stroke={INK} strokeWidth="0.26" />
                <path d={`M${7.4 - i * 0.12} ${y - 0.1} q0.55 0.5 1.1 0`} fill="none" stroke={strand} strokeWidth="0.2" />
              </g>
            ))}
            <path d="M6.9 15.2 L7.6 16.6 L8.3 15.2 Z" fill="#a8322a" stroke={INK} strokeWidth="0.2" />
            <circle cx="7.6" cy="15.0" r="0.35" fill="#a8322a" stroke={INK} strokeWidth="0.18" />
          </g>
        )}
      </g>
    )
  }

  const body = () => {
    switch (outfit) {
      case 'waistcoat':
        return (
          <>
            {/* shirt */}
            <path d="M6.1 13.4 C6.1 11.5, 8 10.6, 12 10.6 C16 10.6, 17.9 11.5, 17.9 13.4 L17.6 21.8 L6.4 21.8 Z" fill={LINEN} stroke={INK} strokeWidth="0.45" />
            <path d="M8 13.5 Q8.6 16 8 18.5 M16 13.5 Q15.4 16 16 18.5" fill="none" stroke={LINEN_SHADE} strokeWidth="0.3" />
            {/* waistcoat panels with pointed fronts */}
            <path
              d="M7 12.4 C7.4 11.2, 9 10.9, 10.3 10.9 L12 15.4 L13.7 10.9 C15 10.9, 16.6 11.2, 17 12.4 L17.4 21.4 L12.6 22.9 L12 22.3 L11.4 22.9 L6.6 21.4 Z"
              fill={`url(#${id}-coat)`}
              stroke={INK}
              strokeWidth="0.42"
              strokeLinejoin="round"
            />
            <path d="M12 15.4 V22.3" stroke={coatDark} strokeWidth="0.32" />
            <path d="M7.7 18.3 h2.4 M13.9 18.3 h2.4" stroke={coatDark} strokeWidth="0.35" strokeLinecap="round" />
            {[16.6, 18.2, 19.8].map((y) => (
              <g key={y}>
                <circle cx="12.65" cy={y} r="0.38" fill={BRASS} stroke={INK} strokeWidth="0.15" />
                <circle cx="12.55" cy={y - 0.12} r="0.12" fill="#fff6d8" />
              </g>
            ))}
          </>
        )
      case 'gown':
        return (
          <>
            {/* full skirt with folds */}
            <path d="M7.3 16.6 C6 20.5, 4.6 25.5, 3.6 29.4 Q12 31.2 20.4 29.4 C19.4 25.5, 18 20.5, 16.7 16.6 Z" fill={`url(#${id}-coat)`} stroke={INK} strokeWidth="0.45" strokeLinejoin="round" />
            <path d="M6.2 22 Q5.6 25.8 5.2 29.3 M18 22 Q18.4 25.8 18.8 29.3" fill="none" stroke={coatDark} strokeWidth="0.3" strokeLinecap="round" />
            <path d="M3.9 29.1 Q12 30.6 20.1 29.1" fill="none" stroke={coatLight} strokeWidth="0.3" opacity="0.7" />
            {/* bodice */}
            <path d="M6.4 13.4 C6.4 11.5, 8 10.6, 12 10.6 C16 10.6, 17.6 11.5, 17.6 13.4 L16.8 17.3 L7.2 17.3 Z" fill={`url(#${id}-coat)`} stroke={INK} strokeWidth="0.45" />
            {/* chemise neckline */}
            <path d="M8.2 11.2 Q12 13.2 15.8 11.2 Q12 12.4 8.2 11.2 Z" fill={LINEN} stroke={INK} strokeWidth="0.22" />
            {/* laced stomacher */}
            <path d="M10.2 11.6 L12 17.2 L13.8 11.6 Z" fill={vest} stroke={INK} strokeWidth="0.28" />
            <path d="M10.9 12.7 L13.1 13.4 M10.9 14.1 L12.9 14.8 M13.1 12.7 L10.9 13.4 M13.1 14.1 L11.1 14.8" stroke={coatDark} strokeWidth="0.22" />
            {/* apron with waist tie */}
            <path d="M8.9 17.3 L7.8 28.9 Q12 29.8 16.2 28.9 L15.1 17.3 Z" fill={LINEN} stroke={INK} strokeWidth="0.36" />
            <path d="M10.2 19 Q10 23.5 9.6 28.6 M13.8 19 Q14 23.5 14.4 28.6" fill="none" stroke={LINEN_SHADE} strokeWidth="0.3" />
            <path d="M6.9 17.3 H17.1" stroke={coatDark} strokeWidth="0.6" />
            {/* small bow where the apron ties */}
            <path d="M12 17.3 l-1.1 -0.55 v1.1 Z M12 17.3 l1.1 -0.55 v1.1 Z" fill={LINEN} stroke={INK} strokeWidth="0.18" strokeLinejoin="round" />
          </>
        )
      case 'cloak':
        return (
          <>
            <path d="M6.1 13.4 C6.1 11.5, 8 10.6, 12 10.6 C16 10.6, 17.9 11.5, 17.9 13.4 L18.4 22.4 L5.6 22.4 Z" fill={vest} stroke={INK} strokeWidth="0.45" />
            {/* the cloak drapes from the shoulders and flares */}
            <path d="M5.9 11.7 C8 10.2, 16 10.2, 18.1 11.7 L20.6 24.2 Q16.6 25.3 13.1 24.6 L12 13.6 L10.9 24.6 Q7.4 25.3 3.4 24.2 Z" fill={`url(#${id}-coat)`} stroke={INK} strokeWidth="0.45" strokeLinejoin="round" />
            <path d="M7.6 14 Q6.6 19 5.6 23.9 M16.4 14 Q17.4 19 18.4 23.9 M9.4 15 Q9 20 8.6 24.6 M14.6 15 Q15 20 15.4 24.6" fill="none" stroke={coatDark} strokeWidth="0.28" strokeLinecap="round" />
            {/* rolled hood collar */}
            <path d="M6.3 11.5 C8.6 13.6, 15.4 13.6, 17.7 11.5 C16 12.2, 8 12.2, 6.3 11.5 Z" fill={coatDark} stroke={INK} strokeWidth="0.3" />
            <circle cx="12" cy="12.5" r="0.75" fill={BRASS} stroke={INK} strokeWidth="0.22" />
            <circle cx="11.8" cy="12.3" r="0.22" fill="#fff6d8" />
          </>
        )
      default:
        return (
          <>
            {/* frock coat with flared tails */}
            <path
              d="M6 13.4 C6 11.5, 8 10.6, 12 10.6 C16 10.6, 18 11.5, 18 13.4 L18.4 19.6 L19.2 23.6 Q15.8 24.6 13.4 22.9 L12 21.6 L10.6 22.9 Q8.2 24.6 4.8 23.6 L5.6 19.6 Z"
              fill={`url(#${id}-coat)`}
              stroke={INK}
              strokeWidth="0.45"
              strokeLinejoin="round"
            />
            {/* waistcoat showing at the front */}
            <path d="M10.1 11 L12 16.2 L13.9 11 L13.6 21.6 L12 21.4 L10.4 21.6 Z" fill={vest} stroke={INK} strokeWidth="0.3" />
            {/* lapels */}
            <path d="M10.1 11 L8.5 12.5 L10.7 15.6 L12 16.2 Z" fill={coatLight} stroke={INK} strokeWidth="0.28" strokeLinejoin="round" />
            <path d="M13.9 11 L15.5 12.5 L13.3 15.6 L12 16.2 Z" fill={coatDark} stroke={INK} strokeWidth="0.28" strokeLinejoin="round" />
            {[17.3, 18.8, 20.3].map((y) => (
              <g key={y}>
                <circle cx="12" cy={y} r="0.4" fill={BRASS} stroke={INK} strokeWidth="0.15" />
                <circle cx="11.88" cy={y - 0.12} r="0.13" fill="#fff6d8" />
              </g>
            ))}
            {/* pocket flaps */}
            <path d="M6.4 19.3 h3 l-0.3 0.8 h-2.4 Z M14.6 19.3 h3 l-0.3 0.8 h-2.4 Z" fill={coatDark} stroke={INK} strokeWidth="0.22" />
            {/* side shading */}
            <path d="M16.6 12 Q17.6 16 17.9 21" fill="none" stroke={coatDark} strokeWidth="0.45" strokeLinecap="round" opacity="0.6" />
          </>
        )
    }
  }

  const hats = () => {
    switch (hat) {
      case 'tricorn':
        return (
          <g>
            <path d="M8.4 3.6 C8.8 0.4, 15.2 0.4, 15.6 3.6 Z" fill="#33271c" stroke={INK} strokeWidth="0.38" />
            <path d="M4.9 4.9 C6.8 1.1, 17.2 1.1, 19.1 4.9 C16.8 3.8, 14.6 5.4, 12 5.4 C9.4 5.4, 7.2 3.8, 4.9 4.9 Z" fill={`url(#${id}-hat)`} stroke={INK} strokeWidth="0.4" strokeLinejoin="round" />
            <path d="M5.2 4.8 C7 3.6, 9.6 3.8, 12 4.8 C14.4 3.8, 17 3.6, 18.8 4.8" fill="none" stroke="#c9a15a" strokeWidth="0.32" />
            {/* cockade */}
            <circle cx="8.3" cy="3.6" r="0.65" fill="#1d1510" stroke="#c9a15a" strokeWidth="0.2" />
            <circle cx="8.3" cy="3.6" r="0.22" fill="#c9a15a" />
            <path d="M10 1.3 Q12 0.6 14 1.3" fill="none" stroke="#6a5642" strokeWidth="0.3" strokeLinecap="round" />
          </g>
        )
      case 'cap':
        return (
          <g>
            <path d="M7.2 5.2 C7 1.2, 17 1.2, 16.8 5.2 Z" fill={`url(#${id}-hat)`} stroke={INK} strokeWidth="0.38" />
            <path d="M12 1.3 V5.1 M9.3 2 Q9.9 3.6 9.6 5.1 M14.7 2 Q14.1 3.6 14.4 5.1" fill="none" stroke="#1d1510" strokeWidth="0.22" opacity="0.6" />
            <circle cx="12" cy="1.3" r="0.4" fill="#4a3a2a" stroke={INK} strokeWidth="0.2" />
            <path d="M6.6 5 H17.4 Q17.6 6.2 16.4 6.1 H7.6 Q6.4 6.2 6.6 5 Z" fill="#1d1510" stroke={INK} strokeWidth="0.26" />
            <path d="M8 1.9 Q12 0.7 16 1.9" fill="none" stroke="#7a6550" strokeWidth="0.3" strokeLinecap="round" />
          </g>
        )
      case 'bonnet':
        return (
          <g>
            <path d="M6.2 7.6 C5 1.4, 19 1.4, 17.8 7.6 C16.8 5.2, 7.2 5.2, 6.2 7.6 Z" fill="#f6ead0" stroke={INK} strokeWidth="0.38" />
            <path d="M6.9 6.8 C7.6 4.6, 16.4 4.6, 17.1 6.8" fill="none" stroke="#d9c7a0" strokeWidth="0.35" />
            <path d="M8.4 2.6 Q12 1.6 15.6 2.6" fill="none" stroke="#fffaf0" strokeWidth="0.4" strokeLinecap="round" />
            {/* ribbon tied under the chin */}
            <path d="M6.6 7.4 Q8.2 10.6 11 10.9 M17.4 7.4 Q15.8 10.6 13 10.9" fill="none" stroke="#7a2e0e" strokeWidth="0.42" strokeLinecap="round" />
            <path d="M12 10.9 l-1.3 -0.6 l0.1 1.3 Z M12 10.9 l1.3 -0.6 l-0.1 1.3 Z" fill="#7a2e0e" stroke={INK} strokeWidth="0.15" />
          </g>
        )
      case 'mobcap':
        return (
          <g>
            <path d="M6.8 5.7 C5.4 0.4, 18.6 0.4, 17.2 5.7 Z" fill="#fdf8ec" stroke={INK} strokeWidth="0.38" />
            <path d="M8.6 2.2 Q12 1.0 15.4 2.2 M9 3.6 Q12 2.8 15 3.6" fill="none" stroke="#e3d7bb" strokeWidth="0.3" strokeLinecap="round" />
            <path
              d="M6.5 5.6 q0.65 1.1 1.3 0 q0.65 1.1 1.3 0 q0.65 1.1 1.3 0 q0.65 1.1 1.3 0 q0.65 1.1 1.3 0 q0.65 1.1 1.3 0 q0.65 1.1 1.3 0 q0.65 1.1 1.3 0 L17.2 5.1 L6.8 5.1 Z"
              fill="#fdf8ec"
              stroke={INK}
              strokeWidth="0.28"
              strokeLinejoin="round"
            />
            <path d="M7.3 4.5 C10 3.7, 14 3.7, 16.7 4.5" fill="none" stroke={coat} strokeWidth="0.6" strokeLinecap="round" />
          </g>
        )
      case 'straw':
        return (
          <g>
            <ellipse cx="12" cy="4.5" rx="7.4" ry="1.6" fill="#e2c97f" stroke={INK} strokeWidth="0.38" />
            <path d="M5.6 4.6 Q12 6.2 18.4 4.6" fill="none" stroke="#b89a52" strokeWidth="0.28" />
            <path d="M8.1 4.3 C8.1 0.7, 15.9 0.7, 15.9 4.3 Z" fill="#ead68f" stroke={INK} strokeWidth="0.38" />
            <path d="M8.6 2.6 Q12 1.8 15.4 2.6 M8.3 3.4 Q12 2.7 15.7 3.4" fill="none" stroke="#c4a65e" strokeWidth="0.2" />
            <path d="M8.15 3.75 H15.85" stroke="#6e2410" strokeWidth="0.65" />
            <path d="M6.4 4.9 l0.5 -0.6 M8 5.4 l0.3 -0.7 M16 5.4 l-0.3 -0.7 M17.6 4.9 l-0.5 -0.6" stroke="#b89a52" strokeWidth="0.2" />
          </g>
        )
      default:
        return null
    }
  }

  return (
    <svg
      viewBox={VIEWBOX[crop]}
      width="100%"
      height="100%"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      className="avatar-svg"
    >
      <defs>
        <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(skin, 14)} />
          <stop offset="0.7" stopColor={skin} />
          <stop offset="1" stopColor={shade(skin, -14)} />
        </linearGradient>
        <linearGradient id={`${id}-coat`} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor={coatLight} />
          <stop offset="0.45" stopColor={coat} />
          <stop offset="1" stopColor={shade(coat, -28)} />
        </linearGradient>
        <linearGradient id={`${id}-hair`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={shade(hairColor, 22)} />
          <stop offset="0.55" stopColor={hairColor} />
          <stop offset="1" stopColor={hairDark} />
        </linearGradient>
        <linearGradient id={`${id}-hat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3a2b" />
          <stop offset="1" stopColor="#241a12" />
        </linearGradient>
        <radialGradient id={`${id}-iris`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#8a5a34" />
          <stop offset="1" stopColor="#3b2414" />
        </radialGradient>
        <radialGradient id={`${id}-blush`}>
          <stop offset="0" stopColor="#e9776a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e9776a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-ground`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {crop === 'full' && <ellipse cx="12" cy="30.3" rx="7" ry="1.4" fill={`url(#${id}-ground)`} />}
      <g className="avatar-figure">
        {leg('l')}
        {leg('r')}

        {arm('l')}

        {body()}

        {accessory === 'satchel' && (
          <g>
            <path d="M7.2 11.8 L16.6 20" stroke="#5a3b1c" strokeWidth="0.85" strokeLinecap="round" />
            <path d="M7.2 11.8 L16.6 20" stroke="#8a6036" strokeWidth="0.3" strokeLinecap="round" />
            <rect x="14.4" y="19" width="4.4" height="3.6" rx="0.7" fill="#7a5128" stroke={INK} strokeWidth="0.34" />
            <path d="M14.4 19.1 H18.8 V20.8 Q16.6 21.6 14.4 20.8 Z" fill="#8a5d30" stroke={INK} strokeWidth="0.26" />
            <rect x="16.3" y="20.4" width="0.6" height="0.8" fill={BRASS} stroke={INK} strokeWidth="0.12" />
          </g>
        )}

        {pose === 'stand' && arm('r')}

        {hairBack()}

        {/* neck with a soft shadow under the chin */}
        <path d="M10.7 9.3 H13.3 V11.4 Q12 12 10.7 11.4 Z" fill={`url(#${id}-skin)`} />
        <path d="M10.7 9.9 Q12 10.9 13.3 9.9 V10.5 Q12 11.3 10.7 10.5 Z" fill={skinDark} opacity="0.35" />
        {/* shirt collar / stock */}
        {!gown && <path d="M9.5 11.2 L12 12.8 L14.5 11.2 L13.3 10.8 L12 11.6 L10.7 10.8 Z" fill={LINEN} stroke={INK} strokeWidth="0.26" strokeLinejoin="round" />}
        {accessory === 'neckerchief' && (
          <g>
            <path d="M9.3 11 Q12 12.3 14.7 11 L12 14.6 Z" fill="#a8322a" stroke={INK} strokeWidth="0.28" />
            <circle cx="12" cy="12.1" r="0.6" fill="#8a2520" stroke={INK} strokeWidth="0.18" />
            <g fill="#f4ecd9" opacity="0.85">
              <circle cx="10.6" cy="11.9" r="0.12" />
              <circle cx="13.4" cy="11.9" r="0.12" />
              <circle cx="12" cy="13.5" r="0.12" />
            </g>
          </g>
        )}
        {accessory === 'fichu' && (
          <g>
            <path d="M6.7 11.8 C8.6 11, 10.6 11.2, 12 13.8 C13.4 11.2, 15.4 11, 17.3 11.8 L15.8 15.6 L12 17 L8.2 15.6 Z" fill={LINEN} stroke={INK} strokeWidth="0.32" strokeLinejoin="round" />
            <path d="M8.6 13 Q10 14.2 11.4 15.6 M15.4 13 Q14 14.2 12.6 15.6" fill="none" stroke={LINEN_SHADE} strokeWidth="0.28" />
          </g>
        )}

        {/* head: rounded cheeks and a soft chin */}
        <ellipse cx="7.7" cy="6.95" rx="0.62" ry="0.88" fill={`url(#${id}-skin)`} stroke={INK} strokeWidth="0.32" />
        <ellipse cx="16.3" cy="6.95" rx="0.62" ry="0.88" fill={`url(#${id}-skin)`} stroke={INK} strokeWidth="0.32" />
        <path d="M7.55 6.7 Q7.75 7.0 7.6 7.35 M16.45 6.7 Q16.25 7.0 16.4 7.35" fill="none" stroke={skinDark} strokeWidth="0.2" />
        <path
          d="M7.7 6.2 C7.7 3.4, 9.6 2.0, 12 2.0 C14.4 2.0, 16.3 3.4, 16.3 6.2 C16.3 9.0, 14.5 10.75, 12 10.75 C9.5 10.75, 7.7 9.0, 7.7 6.2 Z"
          fill={`url(#${id}-skin)`}
          stroke={INK}
          strokeWidth="0.45"
        />
        {/* form shadow on the far side of the face */}
        <path d="M14.9 3.2 C16.7 4.6, 16.8 8.6, 14.0 10.3 C15.5 8.3, 15.7 5.4, 14.9 3.2 Z" fill={skinDark} opacity="0.28" />
        <circle cx="9.15" cy="8.25" r="1.0" fill={`url(#${id}-blush)`} />
        <circle cx="14.85" cy="8.25" r="1.0" fill={`url(#${id}-blush)`} />
        {freckles && (
          <g fill={shade(skin, -55)} opacity="0.8">
            <circle cx="9.0" cy="7.75" r="0.15" />
            <circle cx="9.6" cy="8.05" r="0.13" />
            <circle cx="9.15" cy="8.35" r="0.14" />
            <circle cx="15.0" cy="7.75" r="0.15" />
            <circle cx="14.4" cy="8.05" r="0.13" />
            <circle cx="14.85" cy="8.35" r="0.14" />
            <circle cx="11.6" cy="7.6" r="0.1" />
            <circle cx="12.5" cy="7.65" r="0.1" />
          </g>
        )}

        {hairFront()}

        <Face expression={face} browColor={brow} skin={skin} id={id} />

        {accessory === 'spectacles' && (
          <g fill="none" stroke="#9a7a3a" strokeWidth="0.3">
            <circle cx="10.35" cy="6.65" r="1.1" fill="#fff" fillOpacity="0.12" />
            <circle cx="13.65" cy="6.65" r="1.1" fill="#fff" fillOpacity="0.12" />
            <path d="M11.45 6.55 Q12 6.2 12.55 6.55 M9.25 6.45 L7.9 6.15 M14.75 6.45 L16.1 6.15" />
            <path d="M9.8 6.1 l0.4 -0.3 M13.1 6.1 l0.4 -0.3" stroke="#fff" strokeWidth="0.18" opacity="0.8" />
          </g>
        )}

        {hats()}

        {/* A raised front arm (wave, cheer, think) goes in front of the face. */}
        {pose !== 'stand' && arm('r')}
      </g>
    </svg>
  )
}
