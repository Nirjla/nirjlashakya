# nirjalashakya.com.np

Personal portfolio of Nirjala Shakya (Zala), software / AI agentic engineer in Kathmandu.

## Versions

| Version | What | Where |
| --- | --- | --- |
| v4 (current) | Frosted glass: huge blurred wordmark, tiny caps, one band per role on the journey | `main` |
| v3 | Minimal editorial site: photocopied serif name, looping journey line, index sheet of projects | `portfolio-v.3` |
| v2 | Interactive terminal portfolio | `portfolio-v.2`, tag `v2.0.0` |
| v1 | Earlier versions | `portfolio-v.1`, `portfolio-v.0` |

To run an older version locally: `git checkout v2.0.0 && pnpm install && pnpm dev`.

## Stack

Vite, React 19, TypeScript, plain CSS. Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Content

Content is read from Supabase at runtime, so you can edit it without redeploying:

- `work_groups`: the project blocks, such as on my own and community (`id`, `label`, `note`, `sort_order`). A group with no published items is not shown.
- `work_items`: the projects (`group_id`, `title`, `description`, `stack`, `link`, `sort_order`, `published`). A description can hold a link written as `[text](https://…)`.
- `experience`: one band per role on the journey, oldest first. `join_date` gives the big year and the tenure; leave `end_date` empty for the current role, which shows as NOW in red.
- `education`: the education block
- `tool_groups`: the tools row (`label`, `items` separated by ` · `)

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
