#!/usr/bin/env node
// Build step: collects every icon the site uses into data/icons.json, so the icons ship with the
// pages instead of being requested from the Iconify API by each visitor. Icon names come from the
// source files and from data/profile.json, so run it after fetch-profile.mjs.
// Only icons missing from the committed snapshot are downloaded: usually there is nothing to fetch.
// An icon that can't be downloaded is left out with a warning, so a build never fails on it.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data", "icons.json");
const SOURCES = ["app.vue", "components", "composables", "pages", "data/portfolioData.ts", "data/profile.json"];
const ICON_NAME = /["']([a-z0-9]+(?:-[a-z0-9]+)*):([a-z0-9]+(?:-[a-z0-9]+)*)["']/g;

// Drawn with another icon under the same name: this flag's coat of arms weighs 180 KB, and is a blur at 32px.
const LIGHTER = { "emojione-v1:flag-for-spain": "twemoji:flag-spain" };

const filesIn = (p) =>
  fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((f) => filesIn(path.join(p, f))) : [p];

async function download(prefix, names) {
  const res = await fetch(`https://api.iconify.design/${prefix}.json?icons=${names.join(",")}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Icon names used by the site, grouped by icon set. */
const used = {};
for (const file of SOURCES.flatMap((s) => filesIn(path.join(ROOT, s)))) {
  for (const [, prefix, name] of fs.readFileSync(file, "utf8").matchAll(ICON_NAME)) {
    (used[prefix] ??= new Set()).add(name);
  }
}

const saved = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const out = {};
for (const prefix of Object.keys(used).sort()) {
  const set = saved[prefix] ?? { prefix, icons: {} };
  const has = (name) => set.icons[name] || set.aliases?.[name];
  const missing = [...used[prefix]].filter((name) => !has(name)).sort();
  if (missing.length) {
    try {
      const own = missing.filter((name) => !LIGHTER[`${prefix}:${name}`]);
      const { icons = {}, aliases, width, height } = own.length ? await download(prefix, own) : {};
      for (const name of missing.filter((n) => !own.includes(n))) {
        const [lightPrefix, lightName] = LIGHTER[`${prefix}:${name}`].split(":");
        const light = await download(lightPrefix, [lightName]);
        icons[name] = { width: light.width, height: light.height, ...light.icons[lightName] };
      }
      Object.assign(set, { width: width ?? set.width, height: height ?? set.height });
      Object.assign(set.icons, icons);
      if (aliases) set.aliases = { ...set.aliases, ...aliases };
    } catch (e) {
      console.warn(`[fetch-icons] ${prefix}: ${e.message}`);
    }
    const absent = missing.filter((name) => !has(name));
    if (absent.length) console.warn(`[fetch-icons] not available: ${absent.map((n) => `${prefix}:${n}`).join(", ")}`);
  }

  // Drop icons the site no longer uses, keeping the ones an alias points to
  const pick = (from = {}, keep) => Object.fromEntries(Object.entries(from).filter(([n]) => keep.has(n)).sort(([a], [b]) => (a < b ? -1 : 1)));
  const aliases = pick(set.aliases, used[prefix]);
  const icons = pick(set.icons, new Set([...used[prefix], ...Object.values(aliases).map((a) => a.parent)]));
  if (!Object.keys(icons).length) continue;
  out[prefix] = { prefix, width: set.width, height: set.height, icons };
  if (Object.keys(aliases).length) out[prefix].aliases = aliases;
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(`[fetch-icons] ${Object.values(out).reduce((n, s) => n + Object.keys(s.icons).length, 0)} icons bundled`);
