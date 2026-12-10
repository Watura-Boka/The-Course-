# The Course
A static learning site for Yale Financial Markets (ECON 252, 2011). No accounts and no backend: notes, cards, highlights, answers and progress are saved in the visitor's browser.

## Set up on GitHub Web
1. Upload the contents of this folder to your GitHub repository and enable GitHub Pages (Settings > Pages > deploy from the main branch).
2. Create the workflow file using GitHub's **Add file > Create new file** if GitHub's upload page hides `.github`: use the exact filename `.github/workflows/build-transcripts.yml`, then copy the contents from `GITHUB-WORKFLOW-COPY.txt` into the editor and commit.
3. After the workflow file and project files are committed, GitHub Actions automatically fetches the official Yale transcript HTML pages for all 23 lectures and creates `data/transcripts.json`. You do not need to press **Run workflow**.
4. Open the repository's **Actions** tab to check the **Build lecture data** run. If it fails, open the run and inspect the lecture-specific error messages.
5. Open your GitHub Pages site after the build succeeds.

## Official Yale media
The catalogue in `js/config.js` already contains the official Yale video, MP3 audio and HTML transcript URLs for all 23 lectures. The video and audio stay hosted by Yale; this site links to them rather than copying large media files into your GitHub repository. The build script retrieves the transcript text and chapter timestamps for the synced transcript reader.

## Attribution
Course material: Yale University, Open Yale Courses, ECON 252 Financial Markets (2011), Professor Robert Shiller. The course materials are offered under the Creative Commons Attribution-Noncommercial-Share Alike 3.0 license, subject to Yale's stated exclusions and terms: https://creativecommons.org/licenses/by-nc-sa/3.0/.
