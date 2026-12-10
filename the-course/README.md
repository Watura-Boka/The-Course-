# The Course
A static learning site for GitHub Pages. No accounts and no backend: notes, cards, highlights, answers and progress are saved in the visitor's browser (use **Save backup** on the Home page to keep a copy).

## Set up
1. Upload this whole folder to a GitHub repository and turn on GitHub Pages (Settings > Pages > deploy from the main branch).
2. **Build the lecture data once.** It collects every lecture's YouTube video, transcript, reading and materials from Open Yale Courses.
   - Easiest: repository **Actions** tab > "Build lecture data" > **Run workflow**. In about a minute it adds `data/transcripts.json` to the repository.
   - Or on your computer: `node tools/build-transcripts.mjs` (Node 18+), then upload `data/transcripts.json`.
   The log prints one line per lecture. If any says `NO` or `FAILED`, send me that line.
3. Open your site. Lectures play through YouTube, with the transcript following every word.

## Notes
- Lectures, transcripts and materials belong to Yale University (Open Yale Courses, CC BY-NC-SA 3.0). They are read from Yale's public pages and credited in the site footer.
- Once loaded, the transcripts are cached in the browser. Video needs the internet.
