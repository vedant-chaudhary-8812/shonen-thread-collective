@AGENTS.md

Follow every rule in AGENTS.md (above). In short: after each change, run typecheck, lint, tests and build; push database migrations with `npx supabase db push`; then commit and `git push origin main` so Vercel publishes it. Keep secrets out of git, keep security checks in place, and ask for a grown-up before anything in the "Ask a grown-up first" list.
