import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import {
  experience as fallbackExperience,
  tools as fallbackTools,
  type ToolGroup,
  workGroups as fallbackGroups,
  type ExperienceItem,
  type WorkGroup,
} from './data'

type Content = { groups: WorkGroup[]; experience: ExperienceItem[]; tools: ToolGroup[] }

const month = (d: Date) => d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toLowerCase()

/** Read only the calendar date, so "2024-12-01 00:00" stays December in every timezone. */
const day = (v: string) => {
  const [y, m, d] = v.slice(0, 10).split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

/** "dec 2024 – now", "sep – nov 2024", "2022 – 2026" */
function range(start: string | null, end: string | null, yearsOnly = false): string {
  if (!start) return ''
  const s = day(start)
  if (yearsOnly) return `${s.getUTCFullYear()} – ${end ? day(end).getUTCFullYear() : 'now'}`
  if (!end) return `${month(s)} ${s.getUTCFullYear()} – now`
  const e = day(end)
  return s.getUTCFullYear() === e.getUTCFullYear()
    ? `${month(s)} – ${month(e)} ${e.getUTCFullYear()}`
    : `${month(s)} ${s.getUTCFullYear()} – ${month(e)} ${e.getUTCFullYear()}`
}

const lower = (v: string | null | undefined) => (v ?? '').toLowerCase().replace(/ pvt\. ltd\.?$/, '')

async function load(): Promise<Content | null> {
  const [groups, items, exp, edu, tg] = await Promise.all([
    supabase.from('work_groups').select('id,label,note').order('sort_order'),
    supabase.from('work_items').select('group_id,title,description,stack,link').order('sort_order'),
    supabase.from('experience').select('position,company_name,join_date,end_date').order('join_date', { ascending: false }),
    supabase.from('education').select('degree,college,university,join_date,end_date').order('join_date', { ascending: false }),
    supabase.from('tool_groups').select('label,items').order('sort_order'),
  ])
  if (groups.error || items.error || !groups.data?.length) return null

  return {
    tools: tg.data ?? [],
    groups: groups.data.map((g) => ({
      id: g.id,
      label: g.label,
      note: g.note ?? '',
      items: (items.data ?? [])
        .filter((i) => i.group_id === g.id)
        .map((i) => ({ title: i.title, desc: i.description ?? '', stack: i.stack ?? '', link: i.link ?? undefined })),
    })),
    experience: [
      ...(exp.data ?? []).map((e) => ({
        role: lower(e.position),
        org: lower(e.company_name),
        when: range(e.join_date, e.end_date),
        start: e.join_date ?? undefined,
        end: e.end_date,
      })),
      ...(edu.data ?? []).map((e) => ({
        role: lower(e.degree).replace(/^bachelors in/, 'bachelor in'),
        org: [lower(e.college), lower(e.university)].filter(Boolean).join(', '),
        when: range(e.join_date, e.end_date, true),
        kind: 'edu' as const,
      })),
    ],
  }
}

export function useContent(): Content {
  const [content, setContent] = useState<Content>({ groups: fallbackGroups, experience: fallbackExperience, tools: fallbackTools })

  useEffect(() => {
    let alive = true
    load()
      .then((c) => {
        if (alive && c)
          setContent((prev) => ({
            groups: c.groups,
            experience: c.experience.length ? c.experience : prev.experience,
            tools: c.tools.length ? c.tools : prev.tools,
          }))
      })
      .catch(() => {
        /* keep bundled content */
      })
    return () => {
      alive = false
    }
  }, [])

  return content
}
