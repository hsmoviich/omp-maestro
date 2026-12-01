import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export async function fetchJson(url, headers) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function scanSkillUpdates(catalog, previousCatalog) {
  const agents = join(homedir(), ".agents");
  const stateHome = process.env.XDG_STATE_HOME;
  const lockPath = join(stateHome ? join(stateHome, "skills") : agents, ".skill-lock.json");
  let lock = {};
  try {
    lock = JSON.parse(readFileSync(lockPath, "utf8")).skills;
    if (!lock || typeof lock !== "object" || Array.isArray(lock)) throw new Error("invalid skills map");
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.warn(`  ! Couldn't read ${lockPath} (${error.message}); no skills will be changed.`);
      return [];
    }
  }

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const headers = token ? { authorization: `Bearer ${token}` } : undefined;
  const added = [];
  const groups = new Map();
  for (const { repo, skills } of catalog) {
    const source = repo.toLowerCase();
    const previous = previousCatalog?.find((library) => library.repo.toLowerCase() === source)?.skills;
    for (const name of skills) {
      const entry = lock[name];
      const path = join(agents, "skills", name, "SKILL.md");
      if (entry?.sourceType === "github" && typeof entry.source === "string" && entry.source.toLowerCase() === source && existsSync(path)) {
        if (typeof entry.skillPath !== "string" || !entry.skillPath || !/^[\da-f]{40}$/i.test(entry.skillFolderHash)) {
          console.warn(`  ! ${name}: no recorded upstream folder hash; left unchanged.`);
          continue;
        }
        const ref = entry.ref || "HEAD";
        const key = `${source}:${ref}`;
        if (!groups.has(key)) groups.set(key, { repo, ref, entries: [] });
        const file = entry.skillPath.replace(/\\/g, "/").replace(/\/$/, "");
        groups.get(key).entries.push({ name, hash: entry.skillFolderHash, file, folder: file.replace(/(^|\/)skill\.md$/i, "") });
      } else if (!entry && previousCatalog && !previous?.includes(name) && !existsSync(path)) {
        added.push({ repo, name, add: true });
      }
    }
  }

  const updates = await Promise.all([...groups.values()].map(async ({ repo, ref, entries }) => {
    try {
      const data = await fetchJson(`https://api.github.com/repos/${repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`, headers);
      if (!Array.isArray(data.tree) || !data.sha || data.truncated) throw new Error("incomplete GitHub tree");

      // The skills CLI records the GitHub tree SHA of the entire installed skill folder.
      const wanted = new Map();
      for (const { file, folder } of entries) {
        wanted.set(file, null);
        if (folder) wanted.set(folder, null);
      }
      for (const item of data.tree) if (wanted.has(item.path)) wanted.set(item.path, item);
      const changes = [];
      for (const { name, hash, file, folder } of entries) {
        const upstream = folder ? wanted.get(folder) : data;
        if (!wanted.get(file) || !upstream?.sha || (folder && upstream.type !== "tree")) {
          console.warn(`  ! ${name}: not found at its recorded upstream path; left unchanged.`);
        } else if (upstream.sha.toLowerCase() !== hash.toLowerCase()) {
          changes.push({ repo, name });
        }
      }
      return changes;
    } catch (error) {
      console.warn(`  ! ${repo} (${ref}): couldn't check for skill updates (${error.message}).`);
      return [];
    }
  }));
  return updates.flat().concat(added);
}
