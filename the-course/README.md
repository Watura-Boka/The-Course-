# The Course
A static learning site for GitHub Pages. No accounts and no backend: notes, cards, highlights, answers and progress are saved in the visitor's browser (use **Save backup** on the Home page to keep a copy).

## Set up using GitHub's website
1. Extract this ZIP on your computer.
2. In your GitHub repository, open **Add file > Upload files**. Upload the visible files and folders from this project (such as `index.html`, `css`, `js`, `tools`, `data`, and this README). You can drag the folders into the upload area if your browser supports it. Commit the upload to the `main` branch.
3. **Important: create the Actions workflow separately.** GitHub needs it at a path beginning with `.github`, which is hidden in some file pickers and may be skipped during uploads. Open **Add file > Create new file** in your repository. For the filename, enter exactly `.github/workflows/build-transcripts.yml`. Open the included `GITHUB-WORKFLOW-COPY.txt`, copy the workflow text below its separator, paste it into GitHub, and commit the new file to `main`.
4. The workflow runs automatically after a push. It collects lecture information from Open Yale Courses and creates `data/transcripts.json`; you do not need to press **Run workflow**. The first build may take a few minutes.
5. Turn on GitHub Pages: **Settings > Pages > Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. If the automatic build fails, open **Actions > Build lecture data**, open the failed run, and share the error log with me.

## Notes
- Do not upload the `.github` folder from the ZIP; create the workflow using the GitHub website steps above instead.
- Lectures, transcripts and materials belong to Yale University (Open Yale Courses, CC BY-NC-SA 3.0). They are read from Yale's public pages and credited in the site footer.
- Once loaded, transcripts are cached in the browser. Video needs the internet.
