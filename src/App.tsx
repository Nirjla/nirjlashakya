import { useEffect, useId, useState } from 'react'
import { email, links, type ExperienceItem, type ToolGroup, type WorkGroup } from './data'
import { useContent } from './useContent'

function useKathmanduTime() {
  const format = () =>
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kathmandu',
      hour: 'numeric',
      minute: '2-digit',
    })
      .format(new Date())
      .toLowerCase()

  const [time, setTime] = useState(format)
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 20_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

/** SVG filter: photocopied ink for display type. */
function Filters() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <filter id="xerox" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={2} seed={3} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={4} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves={1} seed={9} result="s" />
        <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.6" result="m" />
        <feComposite in="d" in2="m" operator="in" />
      </filter>
      <filter id="xerox-soft" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={2} seed={3} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={3} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves={1} seed={9} result="s" />
        <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.4" result="m" />
        <feComposite in="d" in2="m" operator="in" />
      </filter>
    </svg>
  )
}

/** Fade elements in once when they first scroll into view. Never hides them again. */
function useReveal(deps: unknown[]) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal, .draw'))
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    document.documentElement.classList.add('js-reveal')
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

const nameLetters = [
  { ch: 'z', y: '0', s: 1, r: -3 },
  { ch: 'a', y: '-14%', s: 0.88, r: 4 },
  { ch: 'l', y: '-34%', s: 1.08, r: -2 },
  { ch: 'a', y: '4%', s: 0.94, r: 5 },
]

function Hero() {
  const time = useKathmanduTime()
  return (
    <header className="hero wrap">
      <div className="hero__top">
        <p className="hero__time">it's {time} in kathmandu</p>
        <div className="hero__intro">
          <h1 className="hero__lede">
            nirjala shakya, software engineer / ai agents engineer. i build with LLMs: retrieval, agents, and the
            backend underneath.
          </h1>
          <nav className="hero__links" aria-label="Primary">
            <a href="#work">see my work</a>
            <a href="#contact">contact</a>
            <a href={links.github} target="_blank" rel="noreferrer">
              github
            </a>
          </nav>
        </div>
      </div>

      <div className="name xerox" aria-hidden="true">
        <span className="bounce name__pre" style={{ transform: 'translateY(-9vw) rotate(-6deg)' }}>
          <span className="rise">(nirjala)</span>
        </span>
        <span className="name__main">
          {nameLetters.map((l, i) => (
            <span key={i} className="bounce" style={{ transform: `translateY(${l.y}) scale(${l.s}) rotate(${l.r}deg)` }}>
              <span className="rise" style={{ animationDelay: `${i * 0.06}s` }}>
                {l.ch}
              </span>
            </span>
          ))}
        </span>
        <span className="bounce name__post" style={{ transform: 'translateY(-14vw) rotate(4deg)' }}>
          <span className="rise" style={{ animationDelay: '0.24s' }}>
            shakya
          </span>
        </span>
        <span className="bounce name__year" style={{ transform: 'translateY(1vw)' }}>
          <span className="rise" style={{ animationDelay: '0.3s' }}>
            2026
          </span>
        </span>
      </div>
    </header>
  )
}

function Work({ workGroups }: { workGroups: WorkGroup[] }) {
  const [tab, setTab] = useState(workGroups[0]?.id ?? '')
  const [open, setOpen] = useState<number | null>(null)
  const baseId = useId()
  const group = workGroups.find((g) => g.id === tab) ?? workGroups[0]

  const select = (id: string) => {
    setTab(id)
    setOpen(null)
  }

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + workGroups.length) % workGroups.length
    select(workGroups[next].id)
    document.getElementById(`${baseId}-tab-${workGroups[next].id}`)?.focus()
  }

  return (
    <section id="work" className="wrap section">
      {/* Texture via an image mask, not an SVG filter: some mobile GPUs drop SVG-filtered text */}
      <div>
        <h2 className="ink work__title">
          things <span className="bounce" style={{ transform: 'translateY(-18%) rotate(-3deg)' }}>i've</span> worked{' '}
          <span className="bounce" style={{ transform: 'translateY(12%) rotate(2deg)', fontWeight: 700 }}>
            on
          </span>
        </h2>
      </div>

      <div role="tablist" aria-label="Work groups" className="tabs">
        {workGroups.map((g, i) => (
          <button
            key={g.id}
            id={`${baseId}-tab-${g.id}`}
            role="tab"
            aria-selected={g.id === tab}
            aria-controls={`${baseId}-panel`}
            tabIndex={g.id === tab ? 0 : -1}
            className="tab"
            onClick={() => select(g.id)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${tab}`} key={tab}>
        <p className="label work__note">{group.note}</p>
        <ul className="work__list">
          {group.items.map((item, i) => {
            const isOpen = open === i
            const descId = `${baseId}-${tab}-${i}`
            return (
              <li key={item.title} className="item" style={{ animationDelay: `${i * 0.05}s` }}>
                <button
                  className="row"
                  aria-expanded={isOpen}
                  aria-controls={descId}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="row__title">{item.title}</span>
                  <span className="row__stack">{item.stack}</span>
                  <span className="row__sign" aria-hidden="true" style={{ transform: isOpen ? 'rotate(45deg)' : 'none' }}>
                    +
                  </span>
                </button>
                <div className="row__panel" data-open={isOpen} inert={!isOpen}>
                  <p id={descId} className="row__desc">
                    {item.desc}
                    {item.link && (
                      <>
                        {' '}
                        <a href={item.link} target="_blank" rel="noreferrer">
                          {item.link.includes('github.com') ? 'view code ↗' : 'visit site ↗'}
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function Tools({ tools }: { tools: ToolGroup[] }) {
  if (!tools.length) return null
  return (
    <section className="wrap section section--tight" aria-labelledby="tools-label">
      <div className="exp">
        <h2 id="tools-label" className="label exp__label">
          tools
        </h2>
        <ul className="exp__list">
          {tools.map((t) => (
            <li key={t.label} className="tools__row reveal">
              <span className="exp__when tools__label">{t.label}</span>
              <span>{t.items}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Experience({ experience }: { experience: ExperienceItem[] }) {
  return (
    <section className="wrap section section--tight" aria-labelledby="exp-label">
      <div className="exp">
        <h2 id="exp-label" className="label exp__label">
          experience
        </h2>
        <ul className="exp__list">
          {experience.map((e) => (
            <li key={e.role + e.when} className="exp__row reveal">
              <span>{e.role}</span>
              <span className="exp__org">{e.org}</span>
              <span className="exp__when">{e.when}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <footer id="contact" className="contact">
      <div className="wrap contact__inner">
        <p className="label reveal contact__label">contact</p>
        <a href={`mailto:${email}`} className="contact__email draw">
          {email}
        </a>
        <p className="contact__links">
          <a href={links.github} target="_blank" rel="noreferrer">
            github
          </a>
          {links.linkedin && (
            <a href={links.linkedin} target="_blank" rel="noreferrer">
              linkedin
            </a>
          )}
        </p>
        <div className="contact__foot">
          <span>© {new Date().getFullYear()} nirjala shakya</span>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const { groups, experience, tools } = useContent()
  useReveal([groups, experience, tools])
  return (
    <div className="page">
      <Filters />
      <Hero />
      <main>
        {groups.length > 0 && <Work workGroups={groups} />}
        <Experience experience={experience} />
        <Tools tools={tools} />
      </main>
      <Contact />
    </div>
  )
}
