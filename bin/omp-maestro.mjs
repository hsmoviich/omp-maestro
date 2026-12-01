#!/usr/bin/env node
// Usage: npx omp-maestro [anthropic|openai|mix|claude-fable]    (or: bunx omp-maestro ...)
// Asks: first installation (plugins, skills, model setup; default setup: mix) or update
// (scans what's installed, lists what changed, you pick what to apply).
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";
import { emitKeypressEvents } from "node:readline";
import { createInterface } from "node:readline/promises";
import { fetchJson, scanSkillUpdates } from "./skill-updates.mjs";

const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"));
const pkg = read("package.json");
const profiles = read("profiles.json");
const skills = read("skills.json");

// `omp-maestro claude fable` and `omp-maestro claude-fable` both work.
const arg = process.argv.slice(2).join("-").toLowerCase();
if (arg && !Object.hasOwn(profiles, arg)) {
  console.error(`Usage: omp-maestro [${Object.keys(profiles).join("|")}]`);
  process.exit(1);
}
const PONYTAIL = "@dietrichgebert/ponytail";
const maestroSpec = process.env.OMP_MAESTRO_SPEC;

const win = process.platform === "win32";
// Windows needs a shell for omp.cmd/npx.cmd; quote args so JSON values survive cmd.exe.
const quote = (arg) => (win ? `"${arg.replace(/"/g, '\\"')}"` : arg);

function run(cmd, args, { optional = false, capture = false } = {}) {
  if (!capture) console.log(`\n> ${cmd} ${args.join(" ")}`);
  // Windows: one pre-quoted command line (passing args alongside shell:true is deprecated).
  const result = spawnSync(win ? [cmd, ...args.map(quote)].join(" ") : cmd, win ? [] : args, {
    shell: win,
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
  });
  if (result.status === 0) return result.stdout ?? "";
  if (optional) {
    console.warn(`  ! failed${result.error ? `: ${result.error.message}` : ""}, continuing`);
    return null;
  }
  console.error(`\n✖ "${cmd} ${args.join(" ")}" failed${result.error ? `: ${result.error.message}` : ""}`);
  process.exit(result.status ?? 1);
}

// First line of `<cmd> --version`, or null when the command is missing or fails.
function probe(cmd) {
  const result = spawnSync(win ? `${cmd} --version` : cmd, win ? [] : ["--version"], {
    shell: win,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return result.status === 0 ? (result.stdout || result.stderr).trim().split("\n")[0] : null;
}

// Launched with bunx or npx? Installs use the same tool.
const viaBun = (process.env.npm_config_user_agent ?? "").startsWith("bun/");

async function confirm(question) {
  if (!process.stdin.isTTY) return false;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question(`\n  ${question} [Y/n] `)).trim().toLowerCase();
  rl.close();
  return answer === "" || answer === "y" || answer === "yes";
}

// Where fresh installs land, so they work in this run without opening a new terminal.
function refreshPath() {
  const dirs = [
    join(homedir(), ".bun", "bin"),
    join(homedir(), ".local", "bin"),
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, "omp"),
    win && "C:\\Program Files\\Git\\cmd",
  ];
  for (const dir of dirs) if (dir && existsSync(dir)) process.env.PATH = `${dir}${delimiter}${process.env.PATH}`;
}

function ompInstallCommand() {
  if (viaBun) return ["bun", ["install", "-g", "@oh-my-pi/pi-coding-agent@latest"]];
  // omp runs on Bun: npm can only install a working omp when Bun is present, otherwise use omp's official installer.
  if (probe("bun")) return ["npm", ["install", "-g", "@oh-my-pi/pi-coding-agent@latest"]];
  return win
    ? ["powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", "irm https://omp.sh/install.ps1 | iex"]]
    : ["sh", ["-c", "curl -fsSL https://omp.sh/install | sh"]];
}

function gitInstallCommand() {
  if (win) {
    return probe("winget")
      ? ["winget", ["install", "--id", "Git.Git", "-e", "--source", "winget", "--accept-package-agreements", "--accept-source-agreements"]]
      : null;
  }
  if (process.platform === "darwin") return probe("brew") ? ["brew", ["install", "git"]] : ["xcode-select", ["--install"]];
  const managers = [
    ["apt-get", ["install", "-y", "git"]],
    ["dnf", ["install", "-y", "git"]],
    ["pacman", ["-S", "--noconfirm", "git"]],
    ["zypper", ["install", "-y", "git"]],
    ["apk", ["add", "git"]],
  ];
  const found = managers.find(([manager]) => probe(manager));
  return found ? ["sudo", [found[0], ...found[1]]] : null;
}

// Ask before installing anything; returns true when the tool works afterwards.
async function offerInstall(name, command, homepage) {
  if (!command) {
    console.log(`\n  No automatic way to install ${name} here — get it from ${homepage}`);
    return false;
  }
  const [cmd, args] = command;
  if (!(await confirm(`Install ${name} now with \`${cmd} ${args.join(" ")}\`?`))) return false;
  run(cmd, args, { optional: true });
  if (probe(name)) return true;
  refreshPath();
  if (!probe(name)) return false;
  console.log(`\n  ✔ ${name} installed. Open a new terminal before using it yourself; this one doesn't see it yet.`);
  return true;
}

function skillsCommand() {
  return viaBun ? (probe("bun") ? ["bun", "x"] : null) : probe("npx") ? ["npx", "-y"] : null;
}

// Check what's installed before touching anything: omp is required, git + npx/bunx only for skills.
// Returns the command prefix that runs the skills CLI, or null when skills must be skipped.
async function preflight() {
  console.log(`\n🎼 Maestro ${pkg.version}: checking your setup\n`);
  const runner = skillsCommand();
  const runnerName = viaBun ? "bunx" : "npx";
  const omp = probe("omp");
  let git = probe("git");
  console.log(omp ? `  ✔ omp is installed (${omp})` : `  ✖ omp not found`);
  console.log(git ? `  ✔ git (${git.replace(/^git version /, "")})` : `  ⚠ git not found — needed to install skills`);
  console.log(runner ? `  ✔ ${runnerName}` : `  ⚠ ${runnerName} not found — needed to install skills`);

  if (!omp && !(await offerInstall("omp", ompInstallCommand(), "https://github.com/can1357/oh-my-pi"))) {
    console.error(
      `\n✖ omp is required. Install it (https://github.com/can1357/oh-my-pi), make sure \`omp --version\` works` +
        ` — open a new terminal if you just installed it — then run this again.`,
    );
    process.exit(1);
  }
  if (!git) git = await offerInstall("git", gitInstallCommand(), "https://git-scm.com/downloads");

  if (!git || !runner) {
    console.warn(`\n  Skills will be skipped; plugins and the model setup still install.`);
    return null;
  }
  return runner;
}

// Checklist: ↑/↓ move, space toggles, enter confirms. Returns the selected flags.
// Non-interactive runs (CI, piped input) keep the defaults.
function checklist(lines, defaultSelected) {
  const selected = lines.map(() => defaultSelected);
  if (!process.stdin.isTTY) {
    lines.forEach((line, i) => console.log(`  ${selected[i] ? "◉" : "◯"} ${line}`));
    return Promise.resolve(selected);
  }

  console.log(`   ↑/↓ move · space select/deselect · enter apply · Ctrl+C cancel\n`);
  const visible = Math.min(lines.length, Math.max(1, (process.stdout.rows || 24) - 6));
  const scrolls = visible < lines.length;
  let cursor = 0;
  const render = (redraw) => {
    // Rows are cut to the terminal width so none wrap and the redraw stays aligned.
    const width = (process.stdout.columns || 80) - 1;
    const start = Math.min(Math.max(0, cursor - Math.floor(visible / 2)), lines.length - visible);
    if (redraw) process.stdout.write(`\x1b[${visible + Number(scrolls)}A`);
    for (let i = start; i < start + visible; i++) {
      const row = `${i === cursor ? "❯" : " "} ${selected[i] ? "◉" : "◯"} ${lines[i]}`;
      process.stdout.write(`\x1b[2K${row.slice(0, width)}\n`);
    }
    if (scrolls) process.stdout.write(`\x1b[2K  ${cursor + 1}/${lines.length}\n`);
  };
  render(false);

  emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  return new Promise((resolve) => {
    const done = () => {
      process.stdin.off("keypress", onKey);
      process.stdin.setRawMode(false);
      process.stdin.pause();
    };
    const onKey = (_text, key = {}) => {
      if (key.ctrl && key.name === "c") {
        done();
        process.exit(130);
      }
      if (key.name === "up") cursor = (cursor + lines.length - 1) % lines.length;
      else if (key.name === "down") cursor = (cursor + 1) % lines.length;
      else if (key.name === "space") selected[cursor] = !selected[cursor];
      else if (key.name === "return" || key.name === "enter") {
        done();
        return resolve(selected);
      } else return;
      render(true);
    };
    process.stdin.on("keypress", onKey);
  });
}

// What a model setup writes: [omp config key, field in profiles.json].
const SETTINGS = [["modelRoles", "modelRoles"], ["retry.fallbackChains", "fallbackChains"]];
const readSetting = (key) => JSON.parse(run("omp", ["config", "get", key], { capture: true }).trim() || "{}");

function applySetup(name) {
  console.log(`\n🎼 Applying the "${name}" model setup`);
  // Merge: only the roles this setup defines are replaced, the user's other roles stay.
  for (const [key, field] of SETTINGS) run("omp", ["config", "set", key, JSON.stringify({ ...readSetting(key), ...profiles[name][field] })]);
}

function runSkills([cmd, ...prefix], args) {
  return run(cmd, [...prefix, "skills", ...args, "-g", "-y"], { optional: true });
}

function installSkills(runner, repo, names) {
  return runSkills(runner, ["add", repo, "-a", "codex", "--skill", ...names]);
}

async function latestVersion(name) {
  try {
    const { version } = await fetchJson(`https://registry.npmjs.org/${name}/latest`);
    if (typeof version !== "string" || !/^\d+\.\d+\.\d+(?:-[\da-z.-]+)?(?:\+[\da-z.-]+)?$/i.test(version)) {
      throw new Error("invalid version");
    }
    return version;
  } catch (error) {
    console.warn(`  ! ${name}: couldn't check npm (${error.message}).`);
  }
}

// shortcut: compare release versions and stable vs prerelease; use semver for prerelease-only upgrades.
function newer(candidate, installed) {
  const [next, nextPre] = candidate.split("+", 1)[0].split(/-(.*)/);
  const [current, currentPre] = installed.split("+", 1)[0].split(/-(.*)/);
  const order = next.localeCompare(current, "en", { numeric: true });
  return order > 0 || (order === 0 && !nextPre && !!currentPre);
}

async function pickMode() {
  if (!process.stdin.isTTY) return "install";
  console.log(`\n🎼 Maestro ${pkg.version}\n  1) First installation\n  2) Update (review and choose changes)`);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    for (;;) {
      const answer = (await rl.question("  Choose 1 or 2: ")).trim();
      if (answer === "1") return "install";
      if (answer === "2") return "update";
    }
  } finally {
    rl.close();
  }
}

async function install() {
  const skillsRunner = await preflight();
  const setup = arg || "mix";
  let chosenSkills = [];
  if (skillsRunner) {
    console.log(`\n🎼 Skill libraries (installed into ~/.agents/skills)`);
    const lines = skills.map(({ repo, description, skills: names }) => `${repo} (${names.length}) — ${description}`);
    const flags = await checklist(lines, true);
    chosenSkills = skills.filter((_, i) => flags[i]);
    console.log(`\n  ${chosenSkills.length ? `Selected: ${chosenSkills.map((s) => s.repo).join(", ")}` : "No skill libraries selected"}`);
  }

  console.log(`\n🎼 Installing plugins`);
  run("omp", ["plugin", "install", PONYTAIL]);
  run("omp", ["plugin", "install", maestroSpec ?? `${pkg.name}@${pkg.version}`]);

  if (chosenSkills.length) console.log(`\n🎼 Installing skills into ~/.agents/skills`);
  for (const { repo, skills: names } of chosenSkills) installSkills(skillsRunner, repo, names);

  applySetup(setup);

  console.log(`
✔ Maestro is leading with the "${setup}" setup — ${profiles[setup].description}${profiles[setup].warning ? `\n\x1b[1;31m⚠ ${profiles[setup].warning}\x1b[0m` : ""}

Next:
  • Jev routing needs a TypeSafe key: export TYPESAFE_API_KEY or add it to ~/.omp/agent/.env
  • Switch setups inside omp:  /maestro ${Object.keys(profiles).join(" | ")}
  • Router controls:           /jev-route status | on | off | verbose

Built on the work of (thank you!):
  • oh-my-pi (omp) ............ github.com/can1357/oh-my-pi
  • ponytail .................. github.com/DietrichGebert/ponytail
  • TypeSafe Jev + SDK ........ typesafe.ai
${skills.map(({ repo }) => `  • ${`${repo} `.padEnd(27, ".")} github.com/${repo}`).join("\n")}
`);
}

async function update() {
  if (!probe("omp")) {
    console.error(`\n✖ omp is not installed. Choose First installation to set up Maestro.`);
    process.exitCode = 1;
    return;
  }
  const { npm } = JSON.parse(run("omp", ["plugin", "list", "--json"], { capture: true }));
  const maestro = npm.find(({ name }) => name === pkg.name);
  if (!maestro) {
    console.error(`\n✖ Maestro is not installed as an omp npm plugin. Choose First installation to set it up.`);
    process.exitCode = 1;
    return;
  }

  console.log(`\n🎼 Checking Maestro ${maestro.version}, ponytail and installed skills…`);
  const runner = skillsCommand();
  const canUpdateSkills = runner && probe("git");
  let previousCatalog;
  if (!canUpdateSkills) {
    console.warn(`  ! git and ${viaBun ? "Bun" : "npx"} are required to update skills; checking plugins only.`);
  } else if (maestroSpec || newer(pkg.version, maestro.version)) {
    try {
      const catalog = JSON.parse(readFileSync(join(maestro.path, "skills.json"), "utf8"));
      if (!Array.isArray(catalog) || catalog.some((lib) => typeof lib?.repo !== "string" || !Array.isArray(lib.skills))) {
        throw new Error("invalid catalog");
      }
      previousCatalog = catalog;
    } catch (error) {
      console.warn(`  ! Couldn't read the installed Maestro catalog (${error.message}); checking existing skills only.`);
    }
  }
  const [maestroLatest, ponytailLatest, changes] = await Promise.all([
    latestVersion(pkg.name),
    latestVersion(PONYTAIL),
    canUpdateSkills ? scanSkillUpdates(skills, previousCatalog) : [],
  ]);
  if (maestroLatest && newer(maestroLatest, pkg.version)) {
    console.warn(`  ! Maestro ${maestroLatest} is available; use \`${viaBun ? "bunx" : "npx"} omp-maestro@latest\` for its catalog.`);
  }

  const items = [];
  if (maestroSpec || newer(pkg.version, maestro.version)) {
    items.push({
      line: `omp-maestro: ${maestro.version} → ${maestroSpec ? "configured package" : pkg.version}`,
      spec: maestroSpec ?? `${pkg.name}@${pkg.version}`,
    });
  }
  const ponytail = npm.find(({ name }) => name === PONYTAIL)?.version;
  if (ponytailLatest && (!ponytail || newer(ponytailLatest, ponytail))) {
    items.push({ line: `ponytail: ${ponytail ?? "not installed"} → ${ponytailLatest}`, spec: `${PONYTAIL}@${ponytailLatest}` });
  }
  if (arg && SETTINGS.some(([key, field]) => {
    const current = readSetting(key);
    return Object.entries(profiles[arg][field]).some(([role, value]) => JSON.stringify(current[role]) !== JSON.stringify(value));
  })) {
    items.push({ line: `Apply the "${arg}" model setup (roles and fallbacks)`, setup: arg });
  }
  for (const skill of changes) {
    items.push({ line: `${skill.add ? "New skill" : "Update skill"}: ${skill.name} (${skill.repo})`, skill });
  }

  if (!items.length) return console.log(`\nNo selectable changes found.`);
  console.log(`\n🎼 Available changes (nothing selected yet)`);
  const flags = await checklist(items.map((item) => item.line), false);
  if (!flags.some(Boolean)) return console.log(`\nNothing selected; no changes made.`);

  const updates = [];
  const additions = new Map();
  let restart = false;
  for (const [i, item] of items.entries()) {
    if (!flags[i]) continue;
    if (item.spec) {
      if (run("omp", ["plugin", "install", item.spec], { optional: true }) === null) process.exitCode = 1;
      else restart = true;
    } else if (item.setup) {
      applySetup(item.setup);
    } else if (item.skill.add) {
      const { name, repo } = item.skill;
      if (!additions.has(repo)) additions.set(repo, []);
      additions.get(repo).push(name);
    } else {
      updates.push(item.skill.name);
    }
  }
  if (updates.length && runSkills(runner, ["update", ...updates]) === null) process.exitCode = 1;
  for (const [repo, names] of additions) {
    if (installSkills(runner, repo, names) === null) process.exitCode = 1;
  }
  if (restart) console.log(`\nRestart omp to load the updated plugins.`);
}

if ((await pickMode()) === "update") await update();
else await install();
