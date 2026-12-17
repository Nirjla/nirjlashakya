import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { email, links, type ExperienceItem, type ToolGroup, type WorkGroup } from './data'
import { useContent } from './useContent'

function useKathmanduTime() {
  const format = () =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kathmandu', hour: 'numeric', minute: '2-digit' })
      .format(new Date())
      .toLowerCase()

  const [time, setTime] = useState(format)
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 20_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

/** Size each huge word (and the email) to fill its row without overflowing. */
function useFit(deps: unknown[]) {
  useLayoutEffect(() => {
    let raf = 0
    const fit = () => {
      for (const el of document.querySelectorAll<HTMLElement>('.sec__mark, .hero__mark, .email')) {
        el.style.fontSize = ''
        const parent = el.parentElement!
        const ps = getComputedStyle(parent)
        const inner = parent.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight)
        const isEmail = el.classList.contains('email')
        const room = inner * (isEmail ? 1 : 0.96)
        const size = parseFloat(getComputedStyle(el).fontSize)
        const need = el.scrollWidth || el.getBoundingClientRect().width
        if (need > 0) el.style.fontSize = Math.min(size * (room / need), isEmail ? 104 : 330) + 'px'
      }
    }
    const run = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(fit)
    }
    fit()
    document.fonts?.ready.then(run)
    addEventListener('resize', run)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', run)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/** True once the element has scrolled into view; never goes back to false. */
function useSeen<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

/** Turns "[text](https://…)" in content into a link. Only http(s) links; everything else stays plain text. */
function withLinks(text: string) {
  const parts: ReactNode[] = []
  const re = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g
  let last = 0
  for (const m of text.matchAll(re)) {
    parts.push(text.slice(last, m.index))
    parts.push(
      <a key={m.index} href={m[2]} target="_blank" rel="noreferrer">
        {m[1]}
      </a>,
    )
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  return parts
}

function Fog({ style, glow }: { style: CSSProperties; glow?: boolean }) {
  return <div className={glow ? 'glow' : 'fog'} style={style} aria-hidden="true" />
}

function Hero() {
  const time = useKathmanduTime()
  return (
    <header className="hero">
      <div className="grid top">
        <div className="logo">nirjala</div>
        <p className="t what">
          <span>[</span>
          <span>ai agents</span>
          <span className="red">&amp;</span>
          <span>backend</span>
          <span>]</span>
        </p>
        <p className="t role">
          <span>software engineer</span>
          <span>© {new Date().getFullYear()}</span>
        </p>
      </div>

      <div className="fog hero__fog1" aria-hidden="true" />
      <div className="fog hero__fog2" aria-hidden="true" />
      <div className="glow hero__glow" aria-hidden="true" />

      <h1 className="mark hero__mark" aria-label="Nirjala Shakya">
        nirjala
      </h1>

      <div className="behind" aria-hidden="true">
        <svg viewBox="0 0 1200 660" preserveAspectRatio="xMidYMid meet">
          <path
            pathLength={1}
            d="M -30 640 C 60 560, 170 470, 178 380 C 184 310, 110 290, 92 340 C 72 400, 190 440, 330 432 C 470 424, 590 400, 680 430 C 770 462, 790 590, 700 598 C 612 606, 586 520, 604 410 C 624 270, 690 120, 820 92 C 950 62, 1100 84, 1240 170"
          />
        </svg>
      </div>

      <div className="grid under">
        <p className="t since red">since 2023</p>
        <p className="t j intro">
          hi, i'm nirjala. i'm a software engineer in kathmandu. these days i mostly work on ai agents and rag, and the
          backend they run on.
        </p>
        <div className="clock">
          <p className="t j">
            it's {time} here in kathmandu. scroll down to see where i've worked and what i've made.
          </p>
          <nav className="t links" aria-label="Primary">
            <a href="#work">see my work</a>
            <a href="#contact">contact</a>
            <a href={links.github} target="_blank" rel="noreferrer">
              github
            </a>
          </nav>
        </div>
      </div>
    </header>
  )
}

/* ---------- journey: one band per role, older years sit deeper behind the glass ---------- */

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

/** "[ 6 months ]" for a finished role (both end months count), "[ 2 years so far ]" for the current one. */
function tenure(start?: string, end?: string | null) {
  if (!start) return ''
  const [sy, sm] = start.slice(0, 7).split('-').map(Number)
  const now = new Date()
  const [ey, em] = end ? end.slice(0, 7).split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1]
  const months = (ey - sy) * 12 + (em - sm) + (end ? 1 : 0)
  if (months < 1) return end ? '' : '[ just started ]'
  const y = Math.floor(months / 12)
  const m = months % 12
  const text = [y && plural(y, 'year'), m && plural(m, 'month')].filter(Boolean).join(', ')
  return `[ ${text}${end ? '' : ' so far'} ]`
}

const DOT_X = [12, 52, 30, 62, 22]
const MOBILE_THREAD = 'M 9 0 C 9 20, 9 32, 9 50 C 9 60, 15 63, 15 57 C 15 51, 9 52, 9.5 60 C 10 76, 9 86, 9 100'
const MOBILE_EXIT = 'M 9 0 C 9 20, 9 32, 9 50 C 9 60, 15 63, 15 57 C 15 51, 9 52, 9.5 60 C 10 78, 40 88, 104 94'

/** The thread through one band: in from the top, a small loop at the dot, out to the next band (or off the page). */
function thread(x: number, top: number, bottom: number | null) {
  const loop = `M ${top} 0 C ${top} 20, ${x} 32, ${x} 50 C ${x} 62, ${x + 7} 66, ${x + 7} 57 C ${x + 7} 48, ${x} 50, ${x + 1} 62`
  return bottom === null ? `${loop} C ${x + 2} 80, 70 85, 104 92` : `${loop} C ${x + 2} 80, ${bottom} 78, ${bottom} 100`
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function Band({ job, i, n }: { job: ExperienceItem; i: number; n: number }) {
  const [ref, seen] = useSeen<HTMLLIElement>()
  const last = i === n - 1
  const current = !job.end
  const x = DOT_X[i % DOT_X.length]
  const top = i === 0 ? x - 6 : x - 2
  const bottom = last ? null : DOT_X[(i + 1) % DOT_X.length] - 2
  const t = n === 1 ? 1 : i / (n - 1) // 0 = oldest, 1 = newest
  const year = current && last ? 'now' : job.start?.slice(0, 4) ?? ''
  const vars = {
    '--dx': `${x}%`,
    '--db': `${lerp(16, 5, t).toFixed(1)}px`,
    '--do': lerp(0.3, 0.82, t).toFixed(2),
    '--mb': `${lerp(9, 3, t).toFixed(1)}px`,
    '--mo': lerp(0.34, 0.82, t).toFixed(2),
  } as CSSProperties
  const dates = job.when.endsWith('now') ? job.when.slice(0, -3) : job.when

  return (
    <li ref={ref} className={`band ${x < 40 ? 'r' : 'l'}${current ? ' now' : ''}${seen ? ' is-in' : ''}`} style={vars}>
      <p className="yr" aria-hidden="true">
        {year}
      </p>
      <svg className="thread" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="d" d={thread(x, top, bottom)} />
        <path className="m" d={last ? MOBILE_EXIT : MOBILE_THREAD} />
      </svg>
      <span className="dot" aria-hidden="true" />
      <div className="job">
        <p className="t row">
          <span className="mid">
            {dates}
            {dates !== job.when && <span className="red">now</span>}
          </span>
          <span className={current ? 'red' : undefined}>{tenure(job.start, job.end)}</span>
        </p>
        <h3>{job.role}</h3>
        <p className="t">{job.org}</p>
      </div>
    </li>
  )
}

function Journey({ experience }: { experience: ExperienceItem[] }) {
  const jobs = experience.filter((e) => e.kind !== 'edu').reverse()
  if (!jobs.length) return null
  return (
    <section className="sec" id="journey" aria-labelledby="journey-label">
      <Fog style={{ width: '46vw', height: '46vw', left: '30vw', top: '2vw', opacity: 0.55 }} />
      <div className="grid sec__head">
        <h2 className="t label" id="journey-label">
          [ how i got here ]
        </h2>
      </div>
      <ol className="bands">
        {jobs.map((job, i) => (
          <Band key={`${job.role}-${job.org}`} job={job} i={i} n={jobs.length} />
        ))}
      </ol>
    </section>
  )
}

/* ---------- work ---------- */

function Projects({ group }: { group: WorkGroup }) {
  return (
    <div className="blk">
      <p className="t red blk__label">[ {group.label} ]</p>
      {group.items.map((item) => (
        <div className="proj" key={item.title}>
          {item.link ? (
            <a className="proj__name" href={item.link} target="_blank" rel="noreferrer">
              {item.title} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <p className="proj__name">{item.title}</p>
          )}
          <p className="t">{withLinks(item.desc.toLowerCase())}</p>
          <p className="t mid">{item.stack}</p>
        </div>
      ))}
    </div>
  )
}

function Work({ groups, experience, tools }: { groups: WorkGroup[]; experience: ExperienceItem[]; tools: ToolGroup[] }) {
  const edu = experience.filter((e) => e.kind === 'edu')
  return (
    <section className="sec" id="work" aria-labelledby="work-label">
      <Fog style={{ width: '40vw', height: '40vw', left: '6vw', top: '6vw', opacity: 0.5 }} />
      <Fog glow style={{ width: '30vw', height: '26vw', left: '56vw', top: '10vw' }} />
      <div className="grid sec__head">
        <h2 className="t label" id="work-label">
          [ things i've worked on ]
        </h2>
      </div>
      <p className="mark sec__mark" aria-hidden="true">
        work
      </p>
      <div className="grid work">
        {groups
          .filter((g) => g.items.length)
          .map((g) => (
            <Projects key={g.id} group={g} />
          ))}
        {edu.length > 0 && (
          <div className="blk">
            <p className="t red blk__label">[ education ]</p>
            {edu.map((e) => (
              <div key={e.role} className="edu">
                <p className="t mid">{e.when}</p>
                <p className="t">{e.role}</p>
                <p className="t">{e.org}</p>
              </div>
            ))}
          </div>
        )}
        {tools.length > 0 && (
          <div className="blk wide">
            <p className="t red blk__label">[ tools ]</p>
            <ul className="tools">
              {tools.map((t) => (
                <li key={t.label}>
                  <p className="t mid">{t.label}</p>
                  {t.items.split(' · ').map((x) => (
                    <p className="t" key={x}>
                      {x}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <footer className="sec contact" id="contact" aria-labelledby="contact-label">
      <Fog style={{ width: '50vw', height: '42vw', left: '25vw', top: 0, opacity: 0.5 }} />
      <div className="grid sec__head">
        <h2 className="t label" id="contact-label">
          [ contact ]
        </h2>
        <p className="t j note mid">got work, an idea, or a question about agents? email me.</p>
      </div>
      <p className="mark sec__mark" aria-hidden="true">
        say hi
      </p>
      <div className="grid">
        <a className="email" href={`mailto:${email}`}>
          {email}
        </a>
      </div>
      <div className="grid bottom">
        <p className="t c1">© {new Date().getFullYear()} nirjala shakya</p>
        <p className="t c2 mid">kathmandu, nepal</p>
        <p className="t c3">
          <span>[</span>
          <a href={links.github} target="_blank" rel="noreferrer">
            github
          </a>
          <span className="red">&amp;</span>
          <a href={links.linkedin} target="_blank" rel="noreferrer">
            linkedin
          </a>
          <span>]</span>
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  const { groups, experience, tools } = useContent()
  useFit([groups, experience, tools])
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="frost" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </svg>
      <Hero />
      <main>
        <Journey experience={experience} />
        <Work groups={groups} experience={experience} tools={tools} />
      </main>
      <Contact />
    </>
  )
}
