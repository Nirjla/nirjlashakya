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

// Short enough to fit on one phone screen, so the whole draw can be watched without scrolling.
const narrow: Layout = {
  w: 400,
  h: 600,
  d: `M 430 -20
      C 300 20, 70 10, 60 70
      C 70 120, 20 146, 14 122
      C 8 98, 50 88, 56 140
      C 62 200, 50 250, 52 300
      C 54 350, 20 376, 14 352
      C 8 328, 50 318, 56 370
      C 62 440, 40 490, 48 530
      C 52 560, 50 590, 56 640`,
  targets: [
    [60, 70],
    [52, 300],
    [48, 530],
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

/** How long one full draw takes, start to end. */
const DRAW_MS = 3200

/** Sine in-out: starts and ends softly but never races in the middle, so the draw reads as one even stroke. */
const ease = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2

export function Journey({ steps }: { steps: ExperienceItem[] }) {
  const layout = useNarrow() ? narrow : wide
  const pathRef = useRef<SVGPathElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLSpanElement>(null)
  const stopRefs = useRef<(HTMLLIElement | null)[]>([])
  const samples = useRef<Sample[]>([])
  const played = useRef(false)
  const [stops, setStops] = useState<Stop[]>([])
  /** drawing: the line has its own layer for the 3 s draw only. done: React owns the finished state. */
  const [phase, setPhase] = useState<'idle' | 'drawing' | 'done'>('idle')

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

  // Draw the line once per page load, from start to end, as soon as it is in view.
  // The line, the pen tip and the stops all read one progress value, so they move together.
  useEffect(() => {
    const box = boxRef.current
    const path = pathRef.current
    if (!box || !path || !stops.length) return
    const total = path.getTotalLength()

    const paint = (p: number) => {
      path.style.strokeDashoffset = String(1 - p)
      const tip = tipRef.current
      if (tip) {
        const pt = path.getPointAtLength(p * total)
        const r = box.getBoundingClientRect()
        tip.style.transform = `translate3d(${(pt.x / layout.w) * r.width}px, ${(pt.y / layout.h) * r.height}px, 0)`
        tip.style.opacity = p > 0.003 && p < 0.997 ? '1' : '0'
      }
      stops.forEach((s, i) => stopRefs.current[i]?.classList.toggle('is-reached', p >= s.at - 0.002))
    }

    if (played.current || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      played.current = true
      paint(1)
      setPhase('done')
      return
    }

    paint(0)
    let raf = 0
    const play = () => {
      played.current = true
      setPhase('drawing')
      const t0 = performance.now()
      const frame = (t: number) => {
        const k = Math.min(1, (t - t0) / DRAW_MS)
        paint(ease(k))
        if (k < 1) raf = requestAnimationFrame(frame)
        else setPhase('done')
      }
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect()
          play()
        }
      },
      // start once (nearly) the whole line is on screen, so the draw is seen from start to end;
      // a line taller than the screen starts once it fills most of the screen
      { threshold: Math.min(0.85, (window.innerHeight * 0.85) / Math.max(1, box.offsetHeight)) },
    )
    io.observe(box)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      // if this effect re-runs mid-draw (e.g. the layout switches), finish drawn rather than restart
      if (played.current) {
        paint(1)
        setPhase('done')
      }
    }
  }, [stops, layout])

  return (
    <div ref={boxRef} className={`trail is-${phase}`} style={{ aspectRatio: `${layout.w} / ${layout.h}` }}>
      <svg className="trail__line" viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden="true" preserveAspectRatio="none">
        <path ref={pathRef} d={layout.d} pathLength={1} />
      </svg>
      {phase !== 'done' && <span ref={tipRef} className="trail__tip" aria-hidden="true" />}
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
              className={`stop stop--${layout.place[i] ?? 'below'}${now ? ' is-now' : ''}${phase === 'done' ? ' is-reached' : ''}`}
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
