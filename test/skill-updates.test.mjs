import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { scanSkillUpdates } from "../bin/skill-updates.mjs";

test("offers only changed installed skills and genuinely new catalog entries", async (t) => {
  const home = mkdtempSync(join(tmpdir(), "maestro-skills-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const state = join(home, "state");
  for (const [key, value] of Object.entries({ HOME: home, USERPROFILE: home, XDG_STATE_HOME: state })) {
    const old = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (old === undefined) delete process.env[key];
      else process.env[key] = old;
    });
  }

  const repo = "example/skills";
  const oldHash = "a".repeat(40);
  const newHash = "b".repeat(40);
  const locked = (name, fields) => ({ source: repo, sourceType: "github", skillPath: `skills/${name}/SKILL.md`, skillFolderHash: oldHash, ...fields });
  const installed = {
    changed: locked("changed", { ref: "release/v1" }),
    current: locked("current"),
    root: locked("root", { skillPath: "SKILL.md" }),
    removed: locked("removed"),
    foreign: locked("foreign", { source: "other/skills" }),
    stale: locked("stale"),
    unchecked: locked("unchecked", { source: "example/unreachable" }),
  };
  for (const name of [...Object.keys(installed), "manual"].filter((name) => name !== "stale")) {
    const dir = join(home, ".agents", "skills", name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "SKILL.md"), `# ${name}\n`);
  }
  mkdirSync(join(state, "skills"), { recursive: true });
  const lockFile = join(state, "skills", ".skill-lock.json");
  writeFileSync(lockFile, JSON.stringify({ version: 3, skills: installed }));

  const tree = (path, sha) => ({ path, sha, type: "tree" });
  const file = (path) => ({ path, sha: oldHash, type: "blob" });
  const fixtures = {
    [`${repo}/git/trees/release%2Fv1`]: { sha: oldHash, tree: [tree("skills/changed", newHash), file("skills/changed/SKILL.md")] },
    [`${repo}/git/trees/HEAD`]: {
      sha: newHash,
      tree: [file("SKILL.md"), tree("skills/current", oldHash), file("skills/current/SKILL.md"), tree("skills/removed", newHash)],
    },
  };
  t.mock.method(globalThis, "fetch", async (url) => {
    const key = new URL(url).pathname.slice("/repos/".length);
    return fixtures[key] ? Response.json(fixtures[key]) : new Response(null, { status: 403 });
  });
  t.mock.method(console, "warn", () => {});

  const before = [{ repo, skills: [...Object.keys(installed), "skipped"] }];
  const catalog = [
    { repo, skills: [...before[0].skills, "new", "manual"] },
    { repo: "example/unreachable", skills: ["unchecked"] },
  ];
  assert.deepEqual(await scanSkillUpdates(catalog, before), [
    { repo, name: "changed" },
    { repo, name: "root" },
    { repo, name: "new", add: true },
  ]);

  writeFileSync(lockFile, "not JSON");
  assert.deepEqual(await scanSkillUpdates(catalog, before), []);
});
