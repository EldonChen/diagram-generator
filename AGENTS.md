# AGENTS.md

## Cursor Cloud specific instructions

`diagram-generator` is a single, fully client-side web app (TanStack Start + React 19 + Vite 8). It persists data in the browser via IndexedDB — there is **no backend, no database, and no environment variables** to configure. The Vite dev server is the only service.

- **Package manager is Bun**, not npm/pnpm. The only lockfile is `bun.lock`. Bun is installed at `~/.bun/bin/bun` (added to PATH via `~/.bashrc`); if `bun` is not found in a non-login shell, call it via its full path `~/.bun/bin/bun`.
- **Run the dev server with `bun --bun run dev`** (note the `--bun` flag, per the README) → serves on **http://localhost:3000**. Standard scripts are in `package.json` (`dev`, `build`, `preview`, `test`, `lint`, `check`).
- `bun run test` (Vitest) and `bun run build` both pass clean.
- `bun run lint` currently reports ~40 **pre-existing** ESLint errors in the repo (e.g. in `src/store/editor-store.ts`). These are not environment issues; most are auto-fixable with `eslint --fix` but should not be touched unless that is the task.
- Despite a `pnpm.onlyBuiltDependencies` block in `package.json` and a `.cursorrules` note to add shadcn via `pnpm dlx shadcn@latest add ...`, dependency install/run uses Bun. Only use `pnpm dlx` for the one-off shadcn component generator.
