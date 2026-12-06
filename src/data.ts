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
    id: 'amnil',
    label: 'at work',
    note: 'company work',
    items: [
      {
        title: 'building agents',
        desc: 'multi-step agents in langgraph, from customer assistants to a decision agent that checks cases against policy rules.',
        stack: 'langgraph · multi-agent',
      },
      {
        title: 'rag, in production',
        desc: 'retrieval microservices with a custom retriever, tuned for relevance.',
        stack: 'rag · microservices',
      },
      {
        title: 'multi-tenant architecture',
        desc: 'one platform serving many clients, with isolated data and per-tenant configuration.',
        stack: 'multi-tenant · microservices',
      },
      {
        title: 'omnichannel chatbot',
        desc: 'one RAG assistant answering customers across social channels.',
        stack: 'omnichannel · rag',
      },
      {
        title: 'botpress, node 12 → 24',
        desc: 'moved our self-hosted botpress v12 from node 12 to node 24.',
        stack: 'botpress v12 · node 24',
      },
    ],
  },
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
        desc: "the club's official site, migrated to next.js and a sanity CMS with auto-deploys.",
        stack: 'next.js · sanity · github actions',
        link: 'https://creativehub.primeitclub.com/',
      },
      {
        title: 'ict meetup',
        desc: "the event's site, api and admin panel: email integration, speakers and editions.",
        stack: 'react · node · admin',
        link: 'https://ictmeetup.primeitclub.com/',
      },
    ],
  },
]

export const experience: ExperienceItem[] = [
  { role: 'associate software engineer', org: 'amnil technologies', when: 'dec 2024 – now' },
  { role: 'node.js trainee', org: 'amnil technologies', when: 'sep – nov 2024' },
  { role: 'frontend developer trainee', org: 'infinity infosys', when: 'oct 2023 – mar 2024' },
  { role: 'bachelor in computer applications', org: 'prime college, tribhuvan university', when: '2022 – 2026', kind: 'edu' },
]

export const tools: ToolGroup[] = [
  { label: 'languages', items: 'typescript · javascript · python' },
  { label: 'ai', items: 'langchain · langgraph · rag · openai · anthropic · gemini' },
  { label: 'backend', items: 'node · nestjs · express · fastapi · postgres · supabase · redis' },
  { label: 'infra', items: 'docker · jenkins · github actions' },
]
