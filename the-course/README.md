# The Course
Static site (GitHub Pages) + Supabase. No accounts; progress is in localStorage.
## Deploy the AI professor
1. Supabase dashboard > Authentication > Sign In / Providers: enable **Anonymous sign-ins**.
2. `supabase link --project-ref jbwjyvpyeiqycfoyjlix` then `supabase db push`
3. `supabase secrets set OPENAI_API_KEY=<new key> ALLOWED_ORIGIN=https://<you>.github.io`
4. `supabase functions deploy professor`
5. Open the site > AI Professor, ask a question and run a quiz. Not working until this succeeds.
## Limits
30 AI requests per visitor per day, 3,000 per day overall (edit in `index.ts`). Raise or lower to suit your budget.

## After updating
Redeploy the function so the live transcript works: `supabase functions deploy professor`. Open the **GitHub Pages address**, not a downloaded copy.
