# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Stack Versions

This project uses **non-standard versions** that differ significantly from training data defaults:

- **Next.js 16.5.3** — breaking changes from earlier versions; consult `node_modules/next/dist/docs/` before writing any code
- **React 19.2.4**
- **Tailwind CSS v4** — configuration is via `@import "tailwindcss"` and `@theme` in CSS, not `tailwind.config.js`
- **ESLint v9** — flat config format (`eslint.config.mjs`), not `.eslintrc`

## Commands

```bash
npm run dev      # Start development server (http://localhost:3001)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

No test runner is configured yet.

## Architecture

App Router layout under `app/`:

- `app/layout.tsx` — root layout; sets up Geist/Geist Mono fonts and global metadata
- `app/page.tsx` — home page (`/`)
- `app/globals.css` — global styles; uses Tailwind v4 `@theme` directive for CSS variables (colors, fonts)

Path alias `@/*` resolves to the project root.
