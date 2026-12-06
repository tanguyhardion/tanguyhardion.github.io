import { ref } from 'vue';
import type { RepoItem } from '~/types/portfolio';
import snapshot from './repos.json';

// Public GitHub repositories shown on the projects page.
// data/repos.json is fetched at build time (scripts/fetch-repos.mjs); refreshRepos() then
// asks GitHub for the live list from the visitor's browser and keeps the snapshot if that fails
// (unauthenticated API: 60 requests per hour per visitor IP).

export const githubUser: string = snapshot.user;

// Skipped: the profile README repo and this site's own repo. Keep in sync with scripts/fetch-repos.mjs.
const HIDDEN = [githubUser, `${githubUser}.github.io`].map(n => n.toLowerCase());

/** Keeps only what the site shows. Must match pick in scripts/fetch-repos.mjs. */
const pickRepo = (r: any): RepoItem => ({
  name: r.name,
  description: r.description,
  url: r.html_url,
  homepage: r.homepage || null,
  language: r.language,
  topics: r.topics ?? [],
  stars: r.stargazers_count,
  pushedAt: r.pushed_at
});

export const repos = ref<RepoItem[]>(snapshot.repos as RepoItem[]);

let refreshed = false;
export async function refreshRepos(): Promise<void> {
  if (refreshed) return;
  refreshed = true;
  try {
    const res = await fetch(
      `https://api.github.com/users/${githubUser}/repos?per_page=100&sort=pushed&type=owner`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (!res.ok) return;
    const live = (await res.json())
      .filter((r: any) => !r.fork && !r.private && !HIDDEN.includes(r.name.toLowerCase()))
      .map(pickRepo);
    if (live.length) repos.value = live;
  } catch {
    // Offline or rate-limited: keep the build-time snapshot.
  }
}
