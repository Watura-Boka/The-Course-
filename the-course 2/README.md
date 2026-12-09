# The Course
Static site for GitHub Pages. No accounts or logins: notes, cards, highlights, answers and progress are saved in the visitor's browser.

## Live transcripts (one small Supabase function)
Yale's pages cannot be read directly from a browser, so a tiny Edge Function reads them. It needs no secrets.
1. `supabase link --project-ref jbwjyvpyeiqycfoyjlix`
2. `supabase functions deploy transcript --no-verify-jwt`
3. Test in a browser: `https://jbwjyvpyeiqycfoyjlix.supabase.co/functions/v1/transcript?n=2` should show JSON with `chapters`.

Each lecture's transcript is cached in the browser after the first load, so it works offline afterwards.
The old `professor` function and `ai_usage` table are no longer used; you can delete them in the Supabase dashboard.
