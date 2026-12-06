#!/usr/bin/env node
// Build step: downloads the public GitHub repositories listed on the projects page into data/repos.json.
// The page also refreshes this list in the visitor's browser, so the snapshot only matters for the
// first render and as a fallback. Uses GITHUB_TOKEN when set (5,000 req/h instead of 60 per IP).
// If GitHub is unreachable it keeps the committed snapshot, so a build never fails on it.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data", "repos.json");
try { process.loadEnvFile(path.join(ROOT, ".env")); } catch {}

const profile = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "profile.json"), "utf8")).profile;
const user = profile.github.replace(/\/$/, "").split("/").pop();
// Skipped: the profile README repo and this site's own repo. Keep in sync with data/githubRepos.ts.
const HIDDEN = [user, `${user}.github.io`].map((n) => n.toLowerCase());

/** Keeps only what the site shows. Must match pickRepo in data/githubRepos.ts. */
const pick = (r) => ({
  name: r.name,
  description: r.description,
  url: r.html_url,
  homepage: r.homepage || null,
  language: r.language,
  topics: r.topics ?? [],
  stars: r.stargazers_count,
  pushedAt: r.pushed_at,
});

try {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed&type=owner`, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const repos = (await res.json())
    .filter((r) => !r.fork && !r.private && !HIDDEN.includes(r.name.toLowerCase()))
    .map(pick);
  fs.writeFileSync(OUT, JSON.stringify({ user, repos }, null, 2) + "\n");
  console.log(`[fetch-repos] ${repos.length} repositories for ${user}`);
} catch (e) {
  if (!fs.existsSync(OUT)) throw e;
  console.warn(`[fetch-repos] ${e.message} — using committed data/repos.json`);
}
