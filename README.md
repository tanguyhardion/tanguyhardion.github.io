# tanguyhardion.github.io

My personal website: experience, education, projects, skills and resumes, in English and French.

**Live at [tanguyhardion.github.io](https://tanguyhardion.github.io)**

Built with [Nuxt 4](https://nuxt.com), TypeScript and SCSS. Prerendered and hosted on GitHub Pages.

## Highlights

- **A color per page.** Each page has its own theme color. On desktop, a backlight follows the cursor: it colors nearby text while keeping it readable, and lights up card borders.
- **Solar system.** The home page draws one with custom shaders.
- **Content lives outside the code.** The profile comes from Supabase and the projects from the GitHub API.
- **Two languages.** The site follows the browser's language and remembers the visitor's choice.

## Run it locally

You need Node.js 24, the version used for deployment.

```bash
npm install
npm run dev
```

The site opens at `http://localhost:3000`. No setup is needed: it uses the data saved in `data/`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run generate` | Refreshes the data and builds the static site into `.output/public` |
| `npm run preview` | Serves the built site locally |
| `npm run fetch-data` | Refreshes the data only |

To pull the latest profile from Supabase, copy `.env.example` to `.env` and fill it in.

## Where the content comes from

| Content | Source | Saved in | Script |
| --- | --- | --- | --- |
| Profile, experience, education, skills | Supabase | `data/profile.json` | `scripts/fetch-profile.mjs` |
| Projects | Public GitHub repositories | `data/repos.json` | `scripts/fetch-repos.mjs` |
| Icons | [Iconify](https://iconify.design) | `data/icons.json` | `scripts/fetch-icons.mjs` |
| Interface text, home page stats | Edited by hand | `data/portfolioData.ts` | |
| Resumes | Edited by hand | `public/resumes/` | |

If a source can't be reached, a local build uses the saved copy.

To use a new icon, write its Iconify name (such as `ph:star-bold`) in a component or in Supabase. If the development server is already running, run `npm run fetch-icons` to download it.

## Project structure

```
pages/         One file per page
components/    Navigation, cards, backlight, solar system
composables/   Language, theme colors, cursor effects
data/          Interface text and saved copies of the content
scripts/       Scripts that refresh the content
assets/scss/   Global styles and design variables
```

## Deployment

GitHub Actions ([`deploy.yml`](.github/workflows/deploy.yml)) deploys every push to `main`. It also checks Supabase once a day and redeploys if the profile has changed.
