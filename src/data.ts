export type WorkItem = {
  title: string
  desc: string
  stack: string
  link?: string
}

export type WorkGroup = {
  id: string
  label: string
  note: string
  items: WorkItem[]
}

export type ExperienceItem = {
  role: string
  org: string
  when: string
  kind?: 'job' | 'edu'
  /** ISO dates, used for the year and tenure on the journey */
  start?: string
  end?: string | null
}

export type ToolGroup = {
  label: string
  items: string
}

export const email = 'shakyanirjala6@gmail.com'

export const links = {
  github: 'https://github.com/nirjla',
  linkedin: 'https://www.linkedin.com/in/nirjalashakya',
}

export const workGroups: WorkGroup[] = [
  {
    id: 'own',
    label: 'on my own',
    note: 'side projects · code on github',
    items: [
      {
        title: 'gradify',
        desc: 'RAG-generated exams with automatic grading of scanned answer sheets.',
        stack: 'nestjs · fastapi · next.js · weaviate',
      },
      {
        title: 'repo insights',
        desc: 'ML-powered insights into any node.js repository.',
        stack: 'node · express · flask · postgres',
      },
    ],
  },
  {
    id: 'club',
    label: 'community',
    note: 'community work · open source',
    items: [
      {
        title: 'prime creative hub',
        desc: "the tech wing of [prime it club](https://primeitclub.com/), looking after the club's technical side.",
        stack: 'next.js · sanity · github actions',
        link: 'https://creativehub.primeitclub.com/',
      },
      {
        title: 'ict meetup',
        desc: "prime it club's flagship event, brought online: the site, api and admin panel behind each edition.",
        stack: 'react · node · admin',
        link: 'https://ictmeetup.primeitclub.com/',
      },
    ],
  },
]

export const experience: ExperienceItem[] = [
  { role: 'associate software engineer', org: 'amnil technologies', when: 'dec 2024 – now', start: '2024-12-01', end: null },
  { role: 'node.js trainee', org: 'amnil technologies', when: 'sep – nov 2024', start: '2024-09-01', end: '2024-11-30' },
  { role: 'frontend developer trainee', org: 'infinity infosys', when: 'oct 2023 – mar 2024', start: '2023-10-01', end: '2024-03-31' },
  { role: 'bachelor in computer applications', org: 'prime college, tribhuvan university', when: '2022 – 2026', kind: 'edu' },
]

export const tools: ToolGroup[] = [
  { label: 'languages', items: 'typescript · javascript · python' },
  { label: 'ai', items: 'langchain · langgraph · rag · openai · anthropic · gemini' },
  { label: 'backend', items: 'node · nestjs · express · fastapi · postgres · supabase · redis' },
  { label: 'infra', items: 'docker · jenkins · github actions' },
]
