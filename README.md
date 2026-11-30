# nirjalashakya.com.np

Personal portfolio of Nirjala Shakya (Zala), software engineer / AI agents engineer in Kathmandu.

## Versions

| Version | What | Where |
| --- | --- | --- |
| v3 (current) | Minimal editorial site: photocopied serif name, tabbed work list | `portfolio-v.3` → `main` |
| v2 | Interactive terminal portfolio | `portfolio-v.2`, tag `v2.0.0` |
| v1 | Earlier versions | `portfolio-v.1`, `portfolio-v.0` |

To run an older version locally: `git checkout v2.0.0 && pnpm install && pnpm dev`.

## Stack

Vite, React 19, TypeScript, plain CSS. Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Content

Content is read from Supabase at runtime, so you can edit it without redeploying:

- `work_groups`: the tabs (`id`, `label`, `note`, `sort_order`)
- `work_items`: the rows (`group_id`, `title`, `description`, `stack`, `link`, `sort_order`, `published`)
- `experience` and `education`: the experience list

`src/data.ts` holds a bundled copy that renders instantly and is used if Supabase is unreachable. Keep it roughly in sync when you make big changes.

Environment variables (set as GitHub secrets for CI):

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY=
```

## Develop

```bash
pnpm install
pnpm dev
pnpm lint && pnpm build
```
