import { Fragment, createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** True once the element has scrolled into view; stays true. */
function useInView<T extends Element>(margin = '0px 0px -12% 0px') {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setOn(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin])
  return [ref, on] as const
}

const InView = createContext(true)

/** A label on the left, typed lines on the right. The label's letters hop when it arrives and on hover. */
export function Block({ label, children }: { label: string; children: ReactNode }) {
  const [ref, on] = useInView<HTMLDivElement>()
  return (
    <div ref={ref} className={on ? 'blk is-on' : 'blk'}>
      <h3 className="blk__label" aria-label={label}>
        {[...label].map((ch, i) => (
          <span key={i} aria-hidden="true" style={{ ['--i' as string]: i }}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </h3>
      <InView.Provider value={on}>
        <div className="blk__body">{children}</div>
      </InView.Provider>
    </div>
  )
}

/**
 * Types its text out once its block is in view. The untyped rest stays in the layout, transparent,
 * so nothing reflows while it types, and screen readers always get the whole string.
 */
export function Type({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  const on = useContext(InView)
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!on) return
    if (reduced()) {
      setN(text.length)
      return
    }
    let raf = 0
    const start = performance.now() + delay * 1000
    const tick = (t: number) => {
      const k = Math.max(0, Math.min(text.length, Math.floor((t - start) / 16)))
      setN(k)
      if (k < text.length) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on, text, delay])

  const typing = on && n > 0 && n < text.length
  return (
    <span className={className ? `type ${className}` : 'type'}>
      {text.slice(0, n)}
      {typing && <span className="caret" aria-hidden="true" />}
      <span className="type__rest">{text.slice(n)}</span>
    </span>
  )
}

/** A hand-drawn underline that draws itself on hover. */
export function Scribble() {
  return (
    <svg className="scribble" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 7 C 14 3, 24 10, 38 6 S 62 2, 74 7 S 92 9, 98 4" />
    </svg>
  )
}

/** Section heading whose words drop in one by one and land at their tilt. */
export function DropTitle({ words }: { words: { text: string; tilt: string; bold?: boolean }[] }) {
  const [ref, on] = useInView<HTMLHeadingElement>('0px 0px -10% 0px')
  return (
    <h2 ref={ref} className={on ? 'ink work__title drop is-on' : 'ink work__title drop'}>
      {words.map((w, i) => (
        <Fragment key={w.text}>
          <span className="bounce" style={{ transform: w.tilt }}>
            <span className="drop__word" style={{ animationDelay: `${i * 0.14}s`, fontWeight: w.bold ? 700 : undefined }}>
              {w.text}
            </span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </h2>
  )
}
