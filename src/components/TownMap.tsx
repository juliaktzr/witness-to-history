import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isPlaceholder, type Figure, type MapPlace, type PlaceKind, type ScenarioMap } from '../content/types'
import { Avatar } from './Avatar'
import type { AvatarPrefs } from '../engine/avatarPrefs'

interface Props {
  map: ScenarioMap
  figures: Figure[]
  visited: string[]
  /** ID of the map place the student's character is standing at or walking to. */
  avatarPlace: string | null
  avatarPrefs: AvatarPrefs
  /** Called when the character finishes walking to a place. */
  onArrive?: (placeId: string) => void
  onOpenFigure: (figureId: string, placeId?: string) => void
  /** Which era's scenery and building style to draw. */
  era?: MapEra
  /** Small title in the map's corner cartouche, for example "Homestead, Pennsylvania · 1892". */
  caption?: string
}

const W = 100
const H = 62

/** Small deterministic pseudo-random so trees land in the same spots every render. */
function seeded(seed: string) {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

/** Place y is a percent of the map's height; the SVG is H units tall. */
const sy = (yPercent: number) => (yPercent * H) / 100

function roadPath(places: MapPlace[]): string {
  if (places.length < 2) return ''
  const pts = [...places].sort((a, b) => a.x - b.x).map((p) => [p.x, sy(p.y) + 3] as const)
  const start = [Math.max(-2, pts[0][0] - 18), pts[0][1] + 4] as const
  const end = [Math.min(W + 2, pts[pts.length - 1][0] + 18), pts[pts.length - 1][1] - 4] as const
  const all = [start, ...pts, end]
  let d = `M ${all[0][0]} ${all[0][1]}`
  for (let i = 1; i < all.length; i++) {
    const [x0, y0] = all[i - 1]
    const [x1, y1] = all[i]
    const cx = (x0 + x1) / 2
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`
  }
  return d
}

export type MapEra = 'colonial' | 'industrial'

const INK = '#2f2215'
const PAPER = '#f4ead2'

/**
 * Buildings drawn like the little symbols on an old engraved town plan:
 * ink outlines, cream walls, hatched roofs. Deliberately generic, so nothing
 * reads as a picture of a specific real building.
 */
function PlaceIcon({ kind, era }: { kind: PlaceKind; era: MapEra }) {
  const wall = era === 'industrial' ? '#e6cfb0' : PAPER
  const sw = 0.38
  switch (kind) {
    case 'meeting_house':
    case 'church':
      return (
        <g>
          <rect x={-4.2} y={-3} width={8.4} height={5.6} fill={wall} stroke={INK} strokeWidth={sw} />
          <polygon points="-4.8,-3 0,-6.3 4.8,-3" fill="url(#tm-hatch)" stroke={INK} strokeWidth={sw} />
          <rect x={-1} y={-9.8} width={2} height={3.8} fill={wall} stroke={INK} strokeWidth={sw} />
          <polygon points="-1.3,-9.8 0,-12.6 1.3,-9.8" fill="url(#tm-hatch-dense)" stroke={INK} strokeWidth={sw} />
          <line x1={0} y1={-12.6} x2={0} y2={-13.8} stroke={INK} strokeWidth={0.3} />
          {[-2.8, -1.4, 1.4, 2.8].map((x) => (
            <rect key={x} x={x - 0.35} y={-1.8} width={0.7} height={1.3} fill={INK} />
          ))}
          <path d="M-0.8,2.6 v-2 a0.8,0.8 0 0 1 1.6,0 v2 z" fill={INK} />
        </g>
      )
    case 'shop':
    case 'tavern':
      if (era === 'industrial') {
        // A plain brick office block with a flat parapet and chimney.
        return (
          <g>
            <rect x={-4.6} y={-4.2} width={9.2} height={6.8} fill={wall} stroke={INK} strokeWidth={sw} />
            <rect x={-4.6} y={-4.2} width={9.2} height={6.8} fill="url(#tm-brick)" opacity={0.6} />
            <rect x={-5} y={-5} width={10} height={0.9} fill={INK} />
            <rect x={2.4} y={-7.2} width={1.2} height={2.3} fill={wall} stroke={INK} strokeWidth={0.3} />
            {[-3.2, -1.2, 1.2, 3.2].map((x) => (
              <g key={x}>
                <rect x={x - 0.45} y={-3.2} width={0.9} height={1.3} fill={INK} />
                <rect x={x - 0.45} y={-0.9} width={0.9} height={1.3} fill={INK} />
              </g>
            ))}
            <rect x={-0.6} y={0.9} width={1.2} height={1.7} fill={PAPER} stroke={INK} strokeWidth={0.25} />
          </g>
        )
      }
      return (
        <g>
          <rect x={-4} y={-3} width={8} height={5.6} fill={wall} stroke={INK} strokeWidth={sw} />
          <polygon points="-4.6,-3 0,-5.8 4.6,-3" fill="url(#tm-hatch)" stroke={INK} strokeWidth={sw} />
          <path d="M-4.4,-1.2 h8.8 l-0.6,1 h-7.6 z" fill="url(#tm-hatch-dense)" stroke={INK} strokeWidth={0.25} />
          <rect x={-3.1} y={0.3} width={2.2} height={1.6} fill={PAPER} stroke={INK} strokeWidth={0.28} />
          <line x1={-2} y1={0.3} x2={-2} y2={1.9} stroke={INK} strokeWidth={0.2} />
          <rect x={1} y={0.1} width={1.6} height={2.5} fill={INK} />
          <rect x={-1} y={-5.1} width={2} height={0.9} fill={PAPER} stroke={INK} strokeWidth={0.22} />
        </g>
      )
    case 'farm':
      return (
        <g>
          <rect x={-4.6} y={-3} width={9.2} height={5.6} fill={wall} stroke={INK} strokeWidth={sw} />
          <rect x={-4.6} y={-3} width={9.2} height={5.6} fill="url(#tm-boards)" opacity={0.7} />
          <polygon points="-5.1,-3 -3.6,-5.8 3.6,-5.8 5.1,-3" fill="url(#tm-hatch)" stroke={INK} strokeWidth={sw} />
          <path d="M-1.3,2.6 v-3 h2.6 v3 M-1.3,-0.4 l2.6,3 M1.3,-0.4 l-2.6,3" fill="none" stroke={INK} strokeWidth={0.3} />
          <path d="M-10,2.4 h5.2 M4.8,2.4 h5.2 M-10,1.2 h5.2 M4.8,1.2 h5.2" stroke={INK} strokeWidth={0.28} />
          {[-9.6, -7.4, -5.2, 5.2, 7.4, 9.6].map((x) => (
            <line key={x} x1={x} y1={0.5} x2={x} y2={3} stroke={INK} strokeWidth={0.32} />
          ))}
        </g>
      )
    case 'dock':
      return (
        <g>
          <rect x={-5.5} y={-1.6} width={11} height={2.6} fill={wall} stroke={INK} strokeWidth={sw} />
          {[-4, -2, 0, 2, 4].map((x) => (
            <line key={x} x1={x} y1={-1.6} x2={x} y2={1} stroke={INK} strokeWidth={0.25} />
          ))}
          {[-4.6, 4.6].map((x) => (
            <line key={x} x1={x} y1={1} x2={x} y2={3.4} stroke={INK} strokeWidth={0.45} />
          ))}
          <path d="M1.8,-1.6 v-2.2 h2 v2.2" fill="url(#tm-hatch-dense)" stroke={INK} strokeWidth={0.28} />
        </g>
      )
    case 'signpost':
      return (
        <g>
          <rect x={-0.45} y={-9} width={0.9} height={12} fill={wall} stroke={INK} strokeWidth={0.3} />
          <path d="M-0.5,-8.5 h6.5 l1.6,1.3 l-1.6,1.3 h-6.5 z" fill={PAPER} stroke={INK} strokeWidth={0.35} />
          <path d="M0.5,-5.2 h-6.5 l-1.6,1.3 l1.6,1.3 h6.5 z" fill={PAPER} stroke={INK} strokeWidth={0.35} />
          <path d="M1.2,-7.2 h4 M-1.2,-3.9 h-4" stroke={INK} strokeWidth={0.2} strokeDasharray="0.5 0.35" />
          <circle cx={-3} cy={3} r={1} fill="url(#tm-hatch-dense)" stroke={INK} strokeWidth={0.25} />
          <circle cx={2.5} cy={3.4} r={0.7} fill="url(#tm-hatch-dense)" stroke={INK} strokeWidth={0.25} />
        </g>
      )
    case 'field':
      return (
        <g>
          <rect x={-8} y={-3.5} width={16} height={7} fill="url(#tm-furrow)" stroke={INK} strokeWidth={0.3} transform="rotate(-6)" />
        </g>
      )
    case 'other':
      if (era === 'industrial') {
        // Works gate: two brick piers with an arched sign between them.
        return (
          <g>
            <rect x={-4.6} y={-5} width={1.8} height={7.6} fill={wall} stroke={INK} strokeWidth={sw} />
            <rect x={2.8} y={-5} width={1.8} height={7.6} fill={wall} stroke={INK} strokeWidth={sw} />
            <rect x={-4.6} y={-5} width={1.8} height={7.6} fill="url(#tm-brick)" opacity={0.6} />
            <rect x={2.8} y={-5} width={1.8} height={7.6} fill="url(#tm-brick)" opacity={0.6} />
            <path d="M-2.8,-3.2 Q0,-6 2.8,-3.2" fill="none" stroke={INK} strokeWidth={0.55} />
            {[-2, -1, 0, 1, 2].map((x) => (
              <line key={x} x1={x} y1={-2.4} x2={x} y2={2.6} stroke={INK} strokeWidth={0.25} />
            ))}
          </g>
        )
      }
      return <PlaceIcon kind="house" era={era} />
    case 'house':
    default:
      return (
        <g>
          <rect x={-3.6} y={-2.6} width={7.2} height={5.2} fill={wall} stroke={INK} strokeWidth={sw} />
          {era === 'industrial' && <rect x={-3.6} y={-2.6} width={7.2} height={5.2} fill="url(#tm-boards)" opacity={0.55} />}
          <polygon points="-4.1,-2.6 0,-5.7 4.1,-2.6" fill="url(#tm-hatch)" stroke={INK} strokeWidth={sw} />
          <rect x={1.8} y={-5.4} width={0.9} height={1.6} fill={wall} stroke={INK} strokeWidth={0.25} />
          <rect x={-2.6} y={-1.3} width={1.3} height={1.2} fill={INK} />
          <rect x={1.3} y={-1.3} width={1.3} height={1.2} fill={INK} />
          <rect x={-0.7} y={0.3} width={1.4} height={2.3} fill={INK} />
        </g>
      )
  }
}

/** One old-map tree: a scalloped crown with hatched shade and a short trunk. */
function Tree({ x, y, r, era }: { x: number; y: number; r: number; era: MapEra }) {
  if (era === 'industrial') {
    // Bare, scrubby trees: the valley was stripped and sooty.
    return (
      <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={0.22} fill="none">
        <path d={`M0,${r} V${-r * 0.4} M0,${-r * 0.1} l${-r * 0.6},${-r * 0.6} M0,${r * 0.2} l${r * 0.6},${-r * 0.7} M${-r * 0.3},${-r * 0.4} l${-r * 0.2},${-r * 0.5} M${r * 0.3},${-r * 0.2} l${r * 0.3},${-r * 0.5}`} />
      </g>
    )
  }
  const bumps = 7
  let d = ''
  for (let i = 0; i <= bumps; i++) {
    const a = (i / bumps) * Math.PI * 2
    const px = Math.cos(a) * r
    const py = Math.sin(a) * r * 0.85 - r * 0.2
    d += i === 0 ? `M${px.toFixed(2)},${py.toFixed(2)}` : ` Q${(Math.cos(a - Math.PI / bumps) * r * 1.35).toFixed(2)},${(Math.sin(a - Math.PI / bumps) * r * 1.15 - r * 0.2).toFixed(2)} ${px.toFixed(2)},${py.toFixed(2)}`
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={r * 0.4} x2={0} y2={r * 1.15} stroke={INK} strokeWidth={0.32} />
      <path d={d + ' Z'} fill={PAPER} stroke={INK} strokeWidth={0.26} />
      <path d={d + ' Z'} fill="url(#tm-hatch)" opacity={0.85} transform={`translate(${(r * 0.35).toFixed(2)} ${(r * 0.12).toFixed(2)}) scale(0.62)`} />
    </g>
  )
}

/** Compass rose in the corner, like the ones on engraved town plans. */
function Compass({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={0.22}>
      <circle r={3.4} fill="none" />
      <circle r={2.9} fill="none" strokeDasharray="0.25 0.35" />
      <polygon points="0,-4.6 0.8,0 0,4.6 -0.8,0" fill={PAPER} />
      <polygon points="0,-4.6 0.8,0 0,0" fill={INK} />
      <polygon points="0,4.6 -0.8,0 0,0" fill={INK} />
      <polygon points="-4.6,0 0,0.7 4.6,0 0,-0.7" fill={PAPER} />
      <polygon points="4.6,0 0,0.7 0,0" fill={INK} />
      <text y={-5.2} textAnchor="middle" fontSize={1.9} fill={INK} stroke="none" fontFamily="Georgia, serif" fontStyle="italic">
        N
      </text>
    </g>
  )
}

/** Shared ink patterns, paper, and the slightly wobbly "hand-cut" line filter. */
function MapDefs({ era }: { era: MapEra }) {
  return (
    <defs>
      <radialGradient id="tm-paper" cx="50%" cy="45%" r="75%">
        <stop offset="0%" stopColor={era === 'industrial' ? '#eadcbf' : '#f3e7cb'} />
        <stop offset="78%" stopColor={era === 'industrial' ? '#d8c39d' : '#e6d3ab'} />
        <stop offset="100%" stopColor={era === 'industrial' ? '#bfa57a' : '#cfb486'} />
      </radialGradient>
      <pattern id="tm-hatch" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="1" stroke={INK} strokeWidth="0.2" />
      </pattern>
      <pattern id="tm-hatch-dense" width="0.6" height="0.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="0.6" stroke={INK} strokeWidth="0.25" />
      </pattern>
      <pattern id="tm-furrow" width="1.1" height="1.1" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0.55" x2="1.1" y2="0.55" stroke={INK} strokeWidth="0.16" />
      </pattern>
      <pattern id="tm-boards" width="1" height="0.9" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0.9" x2="1" y2="0.9" stroke={INK} strokeWidth="0.12" />
      </pattern>
      <pattern id="tm-brick" width="1.6" height="0.8" patternUnits="userSpaceOnUse">
        <path d="M0,0.8 h1.6 M0.8,0 v0.4 M0,0.4 h1.6 M0.1,0.4 v0.4" stroke="#7a2e0e" strokeWidth="0.1" fill="none" />
      </pattern>
      <pattern id="tm-water" width="4" height="1.4" patternUnits="userSpaceOnUse">
        <path d="M0,0.7 q1,-0.5 2,0 t2,0" fill="none" stroke={INK} strokeWidth="0.14" opacity="0.75" />
      </pattern>
      <pattern id="tm-stipple" width="2.2" height="2.2" patternUnits="userSpaceOnUse">
        <circle cx="0.4" cy="0.5" r="0.14" fill={INK} />
        <circle cx="1.5" cy="1.6" r="0.11" fill={INK} />
        <circle cx="1.7" cy="0.4" r="0.08" fill={INK} />
      </pattern>
      <filter id="tm-ink" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" />
        <feDisplacementMap in="SourceGraphic" scale="0.35" />
      </filter>
    </defs>
  )
}

/** Era scenery drawn behind the road and buildings. Generic, never a specific real place. */
function Scenery({ era }: { era: MapEra }) {
  if (era === 'industrial') {
    const stacks = [9, 13, 17, 21, 29, 33]
    return (
      <g filter="url(#tm-ink)">
        {/* Hills along the top, hatched like contour shading */}
        <path d="M0,9 C12,3 22,6 32,4 S52,1 64,5 S86,2 100,6 V0 H0 Z" fill="url(#tm-hatch)" stroke={INK} strokeWidth={0.25} opacity={0.8} />
        {/* The river along the bottom */}
        <path d="M0,52 C20,49 40,54 60,51 S88,49 100,52 V62 H0 Z" fill="#cdbf9e" />
        <path d="M0,52 C20,49 40,54 60,51 S88,49 100,52 V62 H0 Z" fill="url(#tm-water)" stroke={INK} strokeWidth={0.35} />
        {/* Barges */}
        {[
          [38, 56.2],
          [70, 55.4],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M-4,0 h8 l-1,1.4 h-6 z" fill={PAPER} stroke={INK} strokeWidth={0.3} />
            <rect x={-3} y={-0.9} width={6} height={0.9} fill="url(#tm-hatch-dense)" stroke={INK} strokeWidth={0.2} />
          </g>
        ))}
        {/* Railroad along the bank */}
        <path d="M0,46.5 C25,44.5 55,47.5 100,45" fill="none" stroke={INK} strokeWidth={0.32} />
        <path d="M0,47.6 C25,45.6 55,48.6 100,46.1" fill="none" stroke={INK} strokeWidth={0.32} />
        <path d="M0,47 C25,45 55,48 100,45.5" fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="0.18 1" />
        {/* The works: long sheds with sawtooth roofs and a row of stacks */}
        <g>
          <rect x={5} y={18} width={30} height={8} fill="#e2ceaa" stroke={INK} strokeWidth={0.35} />
          <path d={`M5,18 ${Array.from({ length: 10 }, () => 'l1.5,-2 l1.5,2').join(' ')}`} fill="url(#tm-hatch-dense)" stroke={INK} strokeWidth={0.3} />
          <rect x={7} y={26} width={22} height={4.5} fill="#e2ceaa" stroke={INK} strokeWidth={0.35} />
          <rect x={7} y={26} width={22} height={4.5} fill="url(#tm-boards)" opacity={0.6} />
          {stacks.map((x) => (
            <g key={x}>
              <rect x={x - 0.5} y={7.5} width={1} height={10.5} fill={PAPER} stroke={INK} strokeWidth={0.28} />
              <path d={`M${x},7.2 c-1.5,-1.5 1,-2.5 -0.5,-4 c-1,-1 2,-1.6 1.2,-3`} fill="none" stroke={INK} strokeWidth={0.18} strokeDasharray="0.4 0.35" opacity={0.7} />
            </g>
          ))}
          <ellipse cx={20} cy={4.5} rx={17} ry={3.2} fill="url(#tm-stipple)" opacity={0.65} />
        </g>
        {/* The fence around the works */}
        <path d="M3.5,15 H40 V33.5 H27.5 M20.5,33.5 H3.5 Z" fill="none" stroke={INK} strokeWidth={0.3} strokeDasharray="0.9 0.35" />
        {/* Rows of company houses */}
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3, 4].map((col) => {
            const x = 60 + col * 3.4 + (row % 2) * 1.5
            const y = 31 + row * 4.2
            return (
              <g key={`${row}-${col}`} transform={`translate(${x} ${y})`}>
                <rect x={-1.2} y={-0.8} width={2.4} height={1.8} fill={PAPER} stroke={INK} strokeWidth={0.22} />
                <polygon points="-1.4,-0.8 0,-1.9 1.4,-0.8" fill="url(#tm-hatch-dense)" stroke={INK} strokeWidth={0.2} />
              </g>
            )
          }),
        )}
        <path d="M57,29.5 H79 M57,33.7 H79 M57,37.9 H79" stroke={INK} strokeWidth={0.15} strokeDasharray="0.6 0.4" opacity={0.6} />
      </g>
    )
  }
  return (
    <g filter="url(#tm-ink)">
      {/* A brook across the top */}
      <path d="M0,6 C14,10 24,3 38,6 S62,11 74,5 S92,3 100,7 V10 C92,6 82,8 74,8.4 S52,14 38,9 S14,13 0,9.4 Z" fill="#d6caa6" />
      <path d="M0,6 C14,10 24,3 38,6 S62,11 74,5 S92,3 100,7 V10 C92,6 82,8 74,8.4 S52,14 38,9 S14,13 0,9.4 Z" fill="url(#tm-water)" stroke={INK} strokeWidth={0.3} />
      {/* The town common around the meeting house */}
      <ellipse cx={50} cy={29} rx={13} ry={7} fill="none" stroke={INK} strokeWidth={0.25} strokeDasharray="0.5 0.45" />
      {/* Plowed fields near the farm */}
      <rect x={62} y={13} width={12} height={7} fill="url(#tm-furrow)" stroke={INK} strokeWidth={0.28} transform="rotate(-8 68 16)" />
      <rect x={86} y={23} width={11} height={8} fill="url(#tm-furrow)" stroke={INK} strokeWidth={0.28} transform="rotate(12 91 27)" />
      <rect x={70} y={36} width={14} height={7} fill="url(#tm-furrow)" stroke={INK} strokeWidth={0.28} transform="rotate(-4 77 39)" />
      {/* Stone walls */}
      <path d="M58,22 C64,24 70,21 76,24 M60,46 C70,44 80,47 92,44 M2,30 C8,28 12,32 18,30" fill="none" stroke={INK} strokeWidth={0.45} strokeDasharray="0.35 0.4" />
      {/* Hatched pasture and woods edge */}
      <path d="M0,54 C10,50 20,56 30,52 S48,57 60,54 V62 H0 Z" fill="url(#tm-hatch)" opacity={0.45} />
    </g>
  )
}

/**
 * Pins are HTML (fixed pixel size) over a map that scales with the screen, so
 * on narrow phones two pins can collide. After layout, measure them and nudge
 * later pins sideways until they no longer overlap. Re-runs on resize.
 */
function useNudgedPins(deps: unknown[]) {
  const ref = useRef<HTMLDivElement>(null)
  const [dx, setDx] = useState<Record<string, number>>({})
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const measure = () => {
      const pins = [...root.querySelectorAll<HTMLElement>('.pin')]
      const host = root.getBoundingClientRect()
      const boxes = pins.map((el) => {
        const r = el.getBoundingClientRect()
        const prev = Number(el.dataset.dx ?? 0)
        return { id: el.dataset.figure!, l: r.left - prev, r: r.right - prev, t: r.top, b: r.bottom }
      })
      boxes.sort((a, b) => a.l - b.l)
      const next: Record<string, number> = {}
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i]
        let shift = 0
        let leftShift = 0
        for (let j = 0; j < i; j++) {
          const a = boxes[j]
          const vertical = a.t < b.b && b.t < a.b
          if (!vertical) continue
          const aLeft = a.l + (next[a.id] ?? 0)
          const aRight = a.r + (next[a.id] ?? 0)
          if (b.l + shift < aRight + 6 && b.r + shift > aLeft - 6) {
            shift = aRight + 6 - b.l
            leftShift = Math.min(leftShift, aLeft - 6 - b.r)
          }
        }
        const maxRight = host.right - 4 - b.r
        const maxLeft = host.left + 4 - b.l // negative or zero
        // Moving left must not land this pin on another pin already placed.
        const leftIsClear = boxes.slice(0, i).every((a) => {
          const vertical = a.t < b.b && b.t < a.b
          const aLeft = a.l + (next[a.id] ?? 0)
          const aRight = a.r + (next[a.id] ?? 0)
          return !vertical || b.r + leftShift < aLeft - 6 || b.l + leftShift > aRight + 6
        })
        // Prefer moving right; if there is no room, move left instead.
        next[b.id] = shift <= maxRight ? shift : leftShift >= maxLeft && leftIsClear ? leftShift : Math.max(0, maxRight)
      }
      setDx((cur) => (JSON.stringify(cur) === JSON.stringify(next) ? cur : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return { ref, dx }
}

/**
 * Where the character stands for a place, in map percent: on the road, just
 * left of the doorstep, kept far enough from the edges that the character and
 * its "you are here" ring stay fully on the map.
 */
function standPos(p: MapPlace) {
  return { x: Math.min(95, Math.max(5, p.x - 3.5)), y: ((sy(p.y) + 3) / H) * 100 }
}

/** Walking speed: milliseconds per SVG unit of road, clamped to a comfortable range. */
const MS_PER_UNIT = 16
const MIN_WALK_MS = 450
const MAX_WALK_MS = 1600

/**
 * Keeps the character's position in map percent and walks it along the drawn
 * road whenever the target place changes. Reduced motion jumps instantly.
 */
function useWalker(
  places: MapPlace[],
  targetId: string | null,
  roadRef: React.RefObject<SVGPathElement | null>,
  onArrive?: (placeId: string) => void,
) {
  const findPlace = (id: string | null) => places.find((p) => p.id === id)
  const toPos = (p: MapPlace | undefined) => (p ? standPos(p) : null)
  const [pos, setPos] = useState(() => toPos(findPlace(targetId)))
  const [walking, setWalking] = useState(false)
  const [facing, setFacing] = useState<'left' | 'right'>('right')
  const lastId = useRef<string | null>(targetId)
  const onArriveRef = useRef(onArrive)
  onArriveRef.current = onArrive

  useEffect(() => {
    if (targetId === lastId.current) return
    const target = findPlace(targetId)
    const from = pos
    lastId.current = targetId
    if (!target) return
    const to = toPos(target)!
    const road = roadRef.current
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!from || !road || reduce) {
      setPos(to)
      onArriveRef.current?.(target.id)
      return
    }
    // Find the road lengths nearest to the start and end points, then walk between them.
    const total = road.getTotalLength()
    const nearest = (x: number, yPct: number) => {
      const y = (yPct / 100) * H
      let best = 0
      let bestD = Infinity
      for (let l = 0; l <= total; l += 0.5) {
        const pt = road.getPointAtLength(l)
        const d = Math.hypot(pt.x - x, pt.y - y)
        if (d < bestD) {
          bestD = d
          best = l
        }
      }
      return best
    }
    const l0 = nearest(from.x, from.y)
    const l1 = nearest(to.x, to.y)
    const duration = Math.min(MAX_WALK_MS, Math.max(MIN_WALK_MS, Math.abs(l1 - l0) * MS_PER_UNIT))
    setFacing(to.x >= from.x ? 'right' : 'left')
    setWalking(true)
    let raf = 0
    const start = performance.now()
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
    let lastX = from.x
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const l = l0 + (l1 - l0) * ease(t)
      const pt = road.getPointAtLength(l)
      const next = { x: pt.x, y: (pt.y / H) * 100 }
      if (Math.abs(next.x - lastX) > 0.05) setFacing(next.x > lastX ? 'right' : 'left')
      lastX = next.x
      setPos(next)
      if (t < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        setPos(to)
        setWalking(false)
        onArriveRef.current?.(target.id)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      setWalking(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId])

  return { pos, walking, facing }
}

export function TownMap({ map, figures, visited, avatarPlace, avatarPrefs, onArrive, onOpenFigure, era = 'colonial', caption }: Props) {
  const places = map.places
  const { ref, dx } = useNudgedPins([places, figures, visited])
  const roadRef = useRef<SVGPathElement>(null)
  const { pos, walking, facing } = useWalker(places, avatarPlace, roadRef, onArrive)
  const rand = seeded(places.map((p) => p.id).join('|'))
  const trees: { x: number; y: number; r: number }[] = []
  for (let i = 0; i < 26 && trees.length < 18; i++) {
    const x = 3 + rand() * (W - 6)
    const y = 4 + rand() * (H - 8)
    const inScenery =
      era === 'industrial'
        ? (x < 43 && y < 35) || y > 43 || (x > 56 && x < 82 && y > 27 && y < 42)
        : y < 12 || (Math.abs(x - 50) < 14 && Math.abs(y - 29) < 8)
    const clear = !inScenery && places.every((p) => Math.hypot(p.x - x, sy(p.y) - y) > 12)
    if (clear) trees.push({ x, y, r: 1.6 + rand() * 1.4 })
  }
  const here = walking ? undefined : places.find((p) => p.id === (avatarPlace ?? map.here))
  const byPlace = new Map<string, Figure[]>()
  for (const f of figures) if (f.place) byPlace.set(f.place, [...(byPlace.get(f.place) ?? []), f])

  return (
    <div className="town-map" ref={ref}>
      <svg className="town-map-art" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
        <MapDefs era={era} />
        <rect width={W} height={H} fill="url(#tm-paper)" />
        <rect width={W} height={H} fill="url(#tm-stipple)" opacity={0.18} />
        <Scenery era={era} />
        <g filter="url(#tm-ink)">
          <path d={roadPath(places)} fill="none" stroke={INK} strokeWidth={2.7} strokeLinecap="round" />
          <path ref={roadRef} d={roadPath(places)} fill="none" stroke={era === 'industrial' ? '#e4d3b2' : '#efe2c3'} strokeWidth={2.1} strokeLinecap="round" />
          <path d={roadPath(places)} fill="none" stroke={INK} strokeWidth={0.12} strokeDasharray="0.5 1.6" opacity={0.6} />
        </g>
        {trees.map((t, i) => (
          <Tree key={i} x={t.x} y={t.y} r={t.r} era={era} />
        ))}
        {places.map((p) => (
          <g key={p.id} transform={`translate(${p.x} ${sy(p.y)})`}>
            <ellipse cx={0} cy={3} rx={6.5} ry={1.3} fill="url(#tm-hatch)" opacity={0.6} />
            <PlaceIcon kind={p.kind} era={era} />
          </g>
        ))}
        <rect x={0.9} y={0.9} width={W - 1.8} height={H - 1.8} fill="none" stroke={INK} strokeWidth={0.5} />
        <rect x={1.7} y={1.7} width={W - 3.4} height={H - 3.4} fill="none" stroke={INK} strokeWidth={0.18} />
        <Compass x={era === 'industrial' ? 92 : 92} y={era === 'industrial' ? 38 : 53} />
        {here && (
          // Ring at the character's feet, so it is centered on them.
          <g transform={`translate(${standPos(here).x} ${(standPos(here).y / 100) * H})`}>
            <ellipse cx={0} cy={0} rx={3.6} ry={1.3} fill="#7a2e0e" fillOpacity={0.14} stroke="#7a2e0e" strokeWidth={0.4} strokeDasharray="1 0.6" />
          </g>
        )}
      </svg>
      {caption && (
        <span className="map-cartouche" aria-hidden="true">
          {caption}
        </span>
      )}

      {places.map((p) => (
        // Shifting the label left by x% of its own width keeps any label fully
        // on the map: centered in the middle, left-aligned near the left edge.
        <span
          key={p.id}
          className="place-label"
          style={{ left: `${p.x}%`, top: `min(${p.y + 6}%, calc(100% - 1.6rem))`, transform: `translateX(-${p.x}%)` }}
          aria-hidden="true"
        >
          {isPlaceholder(p.label) ? 'Place name coming soon' : p.label}
          {here?.id === p.id && <span className="place-here"> You are here</span>}
        </span>
      ))}

      {pos && (
        <div
          className={`avatar-token ${walking ? 'is-walking' : ''} face-${facing}`}
          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          aria-hidden="true"
          data-walking={walking ? 'true' : 'false'}
        >
          <Avatar prefs={avatarPrefs} />
        </div>
      )}

      {places.map((p, placeIndex) =>
        (byPlace.get(p.id) ?? []).map((f, i) => {
          const done = visited.includes(f.id)
          const placeName = isPlaceholder(p.label) ? 'a place with no name yet' : p.label
          return (
            <button
              key={f.id}
              type="button"
              className={`pin ${done ? 'pin-done' : ''}`}
              data-figure={f.id}
              data-dx={dx[f.id] ?? 0}
              style={{
                left: `clamp(3rem, ${p.x + i * 9}%, calc(100% - 3rem))`,
                top: `max(${p.y - 19}%, 2.7rem)`,
                translate: `${dx[f.id] ?? 0}px 0`,
                ['--i' as string]: placeIndex + i,
              }}
              aria-label={`Talk to ${f.name} at ${placeName}${done ? ' (already talked)' : ''}`}
              onClick={() => onOpenFigure(f.id, p.id)}
            >
              <span className="pin-name" aria-hidden="true">
                {f.name}
                {done && ' ✓'}
              </span>
              <span className="pin-tail" aria-hidden="true" />
            </button>
          )
        }),
      )}
    </div>
  )
}
