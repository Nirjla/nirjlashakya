import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'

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

/** A label on the left, lines on the right. Fades in once when it scrolls into view. */
export function Block({ label, children }: { label: string; children: ReactNode }) {
  const [ref, on] = useInView<HTMLDivElement>()
  return (
    <div ref={ref} className={on ? 'blk is-on' : 'blk'}>
      <h3 className="blk__label">{label}</h3>
      <div className="blk__body">{children}</div>
    </div>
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
export function DropTitle({ id, words }: { id?: string; words: { text: string; tilt: string; bold?: boolean }[] }) {
  const [ref, on] = useInView<HTMLHeadingElement>('0px 0px -10% 0px')
  return (
    <h2 ref={ref} id={id} className={on ? 'ink work__title drop is-on' : 'ink work__title drop'}>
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
