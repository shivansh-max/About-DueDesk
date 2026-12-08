# DueDesk · GitHub Pages copy

This is a separate, GitHub Pages-ready copy of the DueDesk presentation website. Its Vite base uses relative paths, so it works from a repository Pages URL without editing the repository name into the source. The original project folder is separate.

## Publish it on GitHub Pages

1. Create a GitHub repository for this copy. Use the `main` branch, or change the workflow file if you choose a different branch.
2. Push this folder’s contents to the repository’s `main` branch with Git or GitHub Desktop. Be sure to include the hidden `.github/workflows/deploy.yml` file. Keep `package.json`, `package-lock.json`, `vite.config.ts`, the source files, and the `assets` folder. Do not upload `node_modules` or `dist`; `.gitignore` excludes those.
3. On GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
4. Push or commit the files to `main`. GitHub Actions will install the packages, compile the TypeScript/TSX, build the static site, and publish the `dist` folder.
5. Open the repository’s **Actions** tab and wait for **Deploy DueDesk to GitHub Pages** to finish. GitHub will show the live Pages URL in the deployment details and in **Settings → Pages**.

The workflow is already included at `.github/workflows/deploy.yml`. Each later push to `main` publishes an updated version automatically.

## Run it on your computer

Install Node.js LTS from [nodejs.org](https://nodejs.org/) if needed. Open PowerShell in this folder and run:

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://127.0.0.1:5173/`. Keep the terminal open while presenting. Press **Ctrl+C** in that terminal to stop the local site.

To check the production build locally:

```powershell
npm run build
npm run preview
```

## Edit the presentation

- `slides.ts` contains the slide text and the ten speaker scripts.
- `DueDeskStory.tsx` contains the page structure and scroll-linked binary animation.
- `DueDeskStory.css` controls the presentation design.
- `assets` contains the DueDesk screenshots.

Keep the `assets` folder and `package-lock.json` in the GitHub repository.
