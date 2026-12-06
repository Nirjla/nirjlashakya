import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ExperienceItem } from './data'

/**
 * The career path as one continuous ink line that loops across the page.
 * Each role sits on the line; the line keeps going past "now".
 * Stops are placed by finding the point on the path nearest a target, so they always sit on the line.
 */

type Layout = {
  w: number
  h: number
  d: string
  /** target point for each stop, in path order; extra roles fall back to even spacing */
  targets: [number, number][]
  /** where each label sits relative to its dot */
  place: ('right' | 'left' | 'below' | 'above' | 'side')[]
}

const wide: Layout = {
  w: 1200,
  h: 660,
  d: `M -30 640
      C 60 560, 170 470, 178 380
      C 184 310, 110 290, 92 340
      C 72 400, 190 440, 330 432
      C 470 424, 590 400, 680 430
      C 770 462, 790 590, 700 598
      C 612 606, 586 520, 604 410
      C 624 270, 690 120, 820 92
      C 950 62, 1100 84, 1240 170`,
  targets: [
    [132, 300],
    [700, 598],
    [820, 92],
  ],
  place: ['above', 'right', 'below'],
}

const narrow: Layout = {
  w: 400,
  h: 1000,
  d: `M 430 -20
      C 300 30, 90 40, 60 130
      C 70 190, 20 222, 14 192
      C 8 162, 50 150, 56 212
      C 62 300, 50 380, 52 470
      C 54 550, 20 586, 14 556
      C 8 526, 50 514, 56 584
      C 62 690, 40 780, 48 860
      C 52 920, 50 960, 56 1020`,
  targets: [
    [60, 130],
    [52, 470],
    [48, 860],
  ],
  place: ['side', 'side', 'side'],
}

function useNarrow() {
  const q = '(max-width: 700px)'
  const [n, setN] = useState(() => typeof window !== 'undefined' && matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q)
    const on = () => setN(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return n
}

type Stop = { x: number; y: number; at: number }
type Sample = { x: number; y: number }

/**
 * Scroll progress through the trail: 0 when its top reaches 85% of the viewport,
 * 1 when its bottom reaches 70%. The line, the pen tip and the stops all read this one number.
 */
function progressOf(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  const vh = window.innerHeight
  const start = vh * 0.85
  const span = r.height + vh * 0.15
  return Math.min(1, Math.max(0, (start - r.top) / span))
}

export function Journey({ steps }: { steps: ExperienceItem[] }) {
  const layout = useNarrow() ? narrow : wide
  const pathRef = useRef<SVGPathElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLSpanElement>(null)
  const stopRefs = useRef<(HTMLLIElement | null)[]>([])
  const samples = useRef<Sample[]>([])
  const [stops, setStops] = useState<Stop[]>([])

  useLayoutEffect(() => {
    const p = pathRef.current
    if (!p) return
    const total = p.getTotalLength()
    const pts = Array.from({ length: 600 }, (_, i) => {
      const l = (i / 599) * total
      const pt = p.getPointAtLength(l)
      return { x: pt.x, y: pt.y, l }
    })
    samples.current = pts
    const nearest = ([tx, ty]: [number, number]) =>
      pts.reduce((a, b) => ((b.x - tx) ** 2 + (b.y - ty) ** 2 < (a.x - tx) ** 2 + (a.y - ty) ** 2 ? b : a))
    setStops(
      steps.map((_, i) => {
        const target = layout.targets[i]
        const s = target ? nearest(target) : pts[Math.round(((i + 1) / (steps.length + 1)) * 599)]
        return { x: s.x, y: s.y, at: s.l / total }
      }),
    )
  }, [layout, steps])

  // Draw the line with the scroll: one rAF-throttled handler sets the dash, moves the tip and reaches stops.
  useEffect(() => {
    const box = boxRef.current
    const path = pathRef.current
    if (!box || !path || !stops.length) return
    path.style.strokeDasharray = '1'
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches

    let raf = 0
    const paint = () => {
      raf = 0
      const p = still ? 1 : progressOf(box)
      path.style.strokeDashoffset = String(1 - p)
      const pts = samples.current
      const tip = tipRef.current
      if (tip && pts.length) {
        const pt = pts[Math.round(p * (pts.length - 1))]
        tip.style.left = `${(pt.x / layout.w) * 100}%`
        tip.style.top = `${(pt.y / layout.h) * 100}%`
        tip.style.opacity = p > 0.003 && p < 0.997 ? '1' : '0'
      }
      stops.forEach((s, i) => stopRefs.current[i]?.classList.toggle('is-reached', p >= s.at - 0.002))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    if (still) return
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [stops, layout])

  return (
    <div ref={boxRef} className="trail" style={{ aspectRatio: `${layout.w} / ${layout.h}` }}>
      <svg className="trail__line" viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden="true" preserveAspectRatio="none">
        <path ref={pathRef} d={layout.d} pathLength={1} />
      </svg>
      <span ref={tipRef} className="trail__tip" aria-hidden="true" />
      <ol className="trail__stops">
        {steps.map((e, i) => {
          const s = stops[i]
          if (!s) return null
          const now = e.when.endsWith('now')
          return (
            <li
              key={e.role + e.when}
              ref={(el) => {
                stopRefs.current[i] = el
              }}
              className={`stop stop--${layout.place[i] ?? 'below'}${now ? ' is-now' : ''}`}
              style={{ left: `${(s.x / layout.w) * 100}%`, top: `${(s.y / layout.h) * 100}%` }}
            >
              <span className="stop__dot" aria-hidden="true" />
              <div className="stop__text">
                <p className="stop__when">
                  {now ? e.when.replace(/now$/, '') : e.when}
                  {now && <span className="now">now</span>}
                </p>
                <h3 className="stop__role">{e.role}</h3>
                <p className="stop__org">{e.org}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
