# nirjalashakya.com.np

Personal portfolio of Nirjala Shakya (Zala), software / AI agentic engineer in Kathmandu.

## Versions

| Version | What | Where |
| --- | --- | --- |
| v3 (current) | Minimal editorial site: photocopied serif name, looping journey line, index sheet of projects | `portfolio-v.3` → `main` |
| v2 | Interactive terminal portfolio | `portfolio-v.2`, tag `v2.0.0` |
| v1 | Earlier versions | `portfolio-v.1`, `portfolio-v.0` |

To run an older version locally: `git checkout v2.0.0 && pnpm install && pnpm dev`.

## Stack

Vite, React 19, TypeScript, plain CSS. Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Content

Content is read from Supabase at runtime, so you can edit it without redeploying:

- `work_groups`: the project blocks, such as on my own and community (`id`, `label`, `note`, `sort_order`). A group with no published items is not shown.
- `work_items`: the projects (`group_id`, `title`, `description`, `stack`, `link`, `sort_order`, `published`). A description can hold a link written as `[text](https://…)`.
- `experience`: the stops on the journey line, oldest first. The line is shaped for three stops; check where the text lands when you add a fourth.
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
