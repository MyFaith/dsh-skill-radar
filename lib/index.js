import z from "@deepseek-ai/schemastery";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { promisify } from "node:util";
//#region src/protocol.ts
const API_ROOT = "/api/skill-radar";
const RADAR_CONFIG_DEFAULTS = {
	enabled: true,
	autoCheckIntervalMinutes: 60,
	showUpdateBanner: true
};
//#endregion
//#region src/git.ts
const execFileAsync = promisify(execFile);
const GITHUB_REPO_RE = /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/;
function isValidGithubRepo(source) {
	return GITHUB_REPO_RE.test(source.trim());
}
function githubUrl(source) {
	return `https://github.com/${source.trim()}.git`;
}
async function runGit(args, cwd, timeoutMs = 3e4) {
	const { stdout } = await execFileAsync("git", args, {
		cwd,
		timeout: timeoutMs,
		maxBuffer: 8 * 1024 * 1024,
		env: {
			...process.env,
			GIT_TERMINAL_PROMPT: "0"
		}
	});
	return stdout.trim();
}
async function fetchRemoteHeadSha(source) {
	if (!isValidGithubRepo(source)) throw new Error(`Unsupported repository source: ${source}`);
	const sha = ((await runGit([
		"ls-remote",
		githubUrl(source),
		"HEAD"
	], void 0, 15e3)).split("\n")[0] ?? "").split(/\s+/)[0];
	if (!sha || !/^[0-9a-f]{40}$/i.test(sha)) throw new Error(`Could not resolve HEAD commit for ${source}`);
	return sha;
}
async function computeDirHash(dir) {
	const files = [];
	async function walk(current) {
		const entries = await readdir(current, { withFileTypes: true });
		for (const entry of entries) {
			if (entry.name === ".git" || entry.name === ".DS_Store") continue;
			const full = join(current, entry.name);
			if (entry.isDirectory()) await walk(full);
			else if (entry.isFile()) files.push(full);
		}
	}
	await walk(dir);
	files.sort((a, b) => a.localeCompare(b));
	const hash = createHash("sha256");
	for (const file of files) {
		const rel = relative(dir, file).replace(/\\/g, "/");
		const content = await readFile(file);
		hash.update(rel);
		hash.update("\0");
		hash.update(content);
		hash.update("\0");
	}
	return hash.digest("hex");
}
function parseFrontmatterName(markdown) {
	const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
	if (!match) return void 0;
	return match[1].match(/^name:\s*['"]?([^\r\n'"]+)['"]?\s*$/m)?.[1]?.trim();
}
async function exists(path) {
	try {
		await stat(path);
		return true;
	} catch {
		return false;
	}
}
async function findSkillDirectory(repoDir, skillId) {
	const candidates = [
		join(repoDir, "skills", skillId),
		join(repoDir, skillId),
		join(repoDir, ".agents", "skills", skillId)
	];
	for (const dir of candidates) if (await exists(join(dir, "SKILL.md"))) return dir;
	const matches = [];
	async function walk(current, depth) {
		if (depth > 5) return;
		const entries = await readdir(current, { withFileTypes: true });
		for (const entry of entries) {
			if (entry.name === ".git" || entry.name === "node_modules") continue;
			const full = join(current, entry.name);
			if (entry.isFile() && entry.name === "SKILL.md") {
				const folderMatch = basename(current) === skillId;
				let fmMatch = false;
				try {
					fmMatch = parseFrontmatterName(await readFile(full, "utf8")) === skillId;
				} catch {}
				if (folderMatch || fmMatch || current === repoDir) matches.push({
					dir: current,
					exactFolder: folderMatch,
					exactName: fmMatch
				});
			} else if (entry.isDirectory()) await walk(full, depth + 1);
		}
	}
	await walk(repoDir, 0);
	matches.sort((a, b) => {
		const scoreA = (a.exactFolder ? 2 : 0) + (a.exactName ? 1 : 0);
		return (b.exactFolder ? 2 : 0) + (b.exactName ? 1 : 0) - scoreA;
	});
	if (matches.length > 0 && (matches[0].exactFolder || matches[0].exactName || matches.length === 1)) return matches[0].dir;
	throw new Error(`Could not locate SKILL.md for "${skillId}" in repository`);
}
async function cloneAndInstallSkill(source, skillId, skillsRoot, preferredLocalName) {
	if (!isValidGithubRepo(source)) throw new Error(`Only GitHub repositories (owner/repo) are supported for direct install. Got: ${source}`);
	const tempRoot = await mkdtemp(join(tmpdir(), "dsh-skill-radar-"));
	const repoDir = join(tempRoot, "repo");
	try {
		await runGit([
			"clone",
			"--depth",
			"1",
			githubUrl(source),
			repoDir
		], void 0, 6e4);
		const commitSha = await runGit(["rev-parse", "HEAD"], repoDir, 1e4);
		const skillDir = await findSkillDirectory(repoDir, skillId);
		const relSubpath = relative(repoDir, skillDir).replace(/\\/g, "/") || ".";
		const localHash = await computeDirHash(skillDir);
		const safeName = (preferredLocalName || skillId).replace(/[^a-zA-Z0-9._-]/g, "-");
		await mkdir(skillsRoot, { recursive: true });
		const destDir = join(skillsRoot, safeName);
		const stageDir = join(skillsRoot, `.${safeName}.tmp-${Date.now()}`);
		await cp(skillDir, stageDir, { recursive: true });
		await rm(destDir, {
			recursive: true,
			force: true
		});
		await cp(stageDir, destDir, { recursive: true });
		await rm(stageDir, {
			recursive: true,
			force: true
		});
		return {
			localName: safeName,
			repoSubpath: relSubpath,
			commitSha,
			localHash,
			installedPath: destDir
		};
	} finally {
		await rm(tempRoot, {
			recursive: true,
			force: true
		});
	}
}
async function checkRemoteSkillHash(source, repoSubpath) {
	if (!isValidGithubRepo(source)) throw new Error(`Unsupported source: ${source}`);
	const tempRoot = await mkdtemp(join(tmpdir(), "dsh-skill-radar-chk-"));
	const repoDir = join(tempRoot, "repo");
	try {
		await runGit([
			"clone",
			"--depth",
			"1",
			"--filter=blob:none",
			"--sparse",
			githubUrl(source),
			repoDir
		], void 0, 45e3);
		if (repoSubpath && repoSubpath !== ".") await runGit([
			"sparse-checkout",
			"set",
			repoSubpath
		], repoDir, 3e4);
		return {
			commitSha: await runGit(["rev-parse", "HEAD"], repoDir, 1e4),
			remoteHash: await computeDirHash(repoSubpath && repoSubpath !== "." ? join(repoDir, repoSubpath) : repoDir)
		};
	} finally {
		await rm(tempRoot, {
			recursive: true,
			force: true
		});
	}
}
//#endregion
//#region src/local-skills.ts
const DISABLED_DIR_NAME = ".disabled";
const TRASH_DIR_NAME = ".trash";
function parseSkillMarkdown(content, fallbackName) {
	const fm = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
	if (!fm) return {
		name: fallbackName,
		description: ""
	};
	const block = fm[1];
	const nameMatch = block.match(/^name:\s*['"]?([^\r\n'"]+)['"]?\s*$/m);
	const descMatch = block.match(/^description:\s*['"]?([^\r\n'"]+)['"]?\s*$/m);
	return {
		name: nameMatch?.[1]?.trim() || fallbackName,
		description: descMatch?.[1]?.trim() || ""
	};
}
async function scanDirectory(dir, enabled, trackedMap) {
	const results = [];
	let entries;
	try {
		entries = await readdir(dir, { withFileTypes: true });
	} catch {
		return results;
	}
	for (const entry of entries) {
		if (!entry.isDirectory()) continue;
		if (entry.name.startsWith(".")) continue;
		const skillDir = join(dir, entry.name);
		const skillFile = join(skillDir, "SKILL.md");
		let raw;
		try {
			raw = await readFile(skillFile, "utf8");
		} catch {
			continue;
		}
		const meta = parseSkillMarkdown(raw, entry.name);
		const tracked = trackedMap.get(entry.name);
		results.push({
			name: entry.name,
			description: meta.description,
			path: skillDir,
			enabled,
			origin: tracked ? "tracked" : "dsh",
			tracked,
			updateAvailable: tracked?.updateAvailable ?? false
		});
	}
	return results;
}
function formatSourceLabel(source) {
	switch (source) {
		case "bundled": return "DSH 预置";
		case "runtime": return "运行时";
		case "user-agents": return "~/.agents/skills";
		case "user-dsh": return "~/.dsh/skills";
		case "project-dsh": return "项目 .dsh";
		case "project-agents": return "项目 .agents";
		default: return source;
	}
}
async function listLocalSkills(skillsRoot, store, registrySkills = []) {
	const trackedList = await store.listTracked();
	const trackedMap = /* @__PURE__ */ new Map();
	for (const rec of trackedList) trackedMap.set(rec.localName, rec);
	const [enabledItems, disabledItems] = await Promise.all([scanDirectory(skillsRoot, true, trackedMap), scanDirectory(join(skillsRoot, DISABLED_DIR_NAME), false, trackedMap)]);
	const all = [...enabledItems, ...disabledItems];
	const seenNames = new Set(all.map((item) => item.name));
	for (const reg of registrySkills) {
		if (seenNames.has(reg.name)) continue;
		seenNames.add(reg.name);
		const isBundled = reg.source === "bundled" || reg.source === "runtime";
		const resolvedPath = reg.path || (reg.resourceBase?.kind === "directory" ? reg.resourceBase.path : reg.provider || "内置技能");
		all.push({
			name: reg.name,
			description: reg.description || "",
			path: resolvedPath,
			enabled: true,
			origin: isBundled ? "builtin" : "external",
			sourceLabel: formatSourceLabel(reg.source),
			readonly: true,
			updateAvailable: false
		});
	}
	const originWeight = (origin) => {
		switch (origin) {
			case "tracked": return 0;
			case "dsh": return 1;
			case "external": return 2;
			case "builtin": return 3;
		}
	};
	all.sort((a, b) => {
		const owA = originWeight(a.origin);
		const owB = originWeight(b.origin);
		if (owA !== owB) return owA - owB;
		if (a.updateAvailable !== b.updateAvailable) return a.updateAvailable ? -1 : 1;
		if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
		return a.name.localeCompare(b.name);
	});
	return all;
}
async function toggleLocalSkill(skillsRoot, name, enabled) {
	const safeName = name.replace(/[/\\]/g, "");
	const activePath = join(skillsRoot, safeName);
	const disabledRoot = join(skillsRoot, DISABLED_DIR_NAME);
	const disabledPath = join(disabledRoot, safeName);
	if (enabled) {
		await mkdir(skillsRoot, { recursive: true });
		await rename(disabledPath, activePath);
	} else {
		await mkdir(disabledRoot, { recursive: true });
		await rename(activePath, disabledPath);
	}
}
async function trashLocalSkill(skillsRoot, name, store) {
	const safeName = name.replace(/[/\\]/g, "");
	const activePath = join(skillsRoot, safeName);
	const disabledPath = join(skillsRoot, DISABLED_DIR_NAME, safeName);
	const trashRoot = join(skillsRoot, TRASH_DIR_NAME);
	const trashDest = join(trashRoot, `${safeName}-${Date.now()}`);
	await mkdir(trashRoot, { recursive: true });
	try {
		await rename(activePath, trashDest);
	} catch {
		await rename(disabledPath, trashDest);
	}
	await store.removeTracked(safeName);
}
//#endregion
//#region src/skills-sh.ts
async function searchSkillsSh(query, limit = 24, trackedByKey = /* @__PURE__ */ new Map()) {
	const normalized = query.trim() || "skill";
	if (normalized.length < 2) return [];
	const url = `https://skills.sh/api/search?q=${encodeURIComponent(normalized)}&limit=${Math.min(Math.max(limit, 1), 50)}`;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 12e3);
	try {
		const res = await fetch(url, {
			signal: controller.signal,
			headers: {
				accept: "application/json",
				"user-agent": "dsh-skill-radar/0.1.0"
			}
		});
		if (!res.ok) throw new Error(`skills.sh returned HTTP ${res.status}`);
		const data = await res.json();
		return (Array.isArray(data.skills) ? data.skills : []).filter((item) => isValidGithubRepo(item.source)).map((item) => {
			const key = `${item.source}/${item.skillId}`;
			const tracked = trackedByKey.get(key);
			const isInstalled = Boolean(tracked);
			return {
				id: item.id || key,
				source: item.source,
				skillId: item.skillId,
				name: item.name || item.skillId,
				installs: typeof item.installs === "number" ? item.installs : 0,
				installed: isInstalled,
				updateAvailable: tracked?.updateAvailable ?? false,
				localName: tracked?.localName,
				githubSupported: true
			};
		});
	} finally {
		clearTimeout(timer);
	}
}
//#endregion
//#region src/routes.ts
function jsonResponse(status, payload) {
	return Response.json(payload, {
		status,
		headers: { "cache-control": "no-store" }
	});
}
async function readJsonBody(request) {
	const text = (await request.text()).trim();
	if (!text) return {};
	return JSON.parse(text);
}
function makeRadarFetchRoutes(deps) {
	const wrap = (method, path, handler) => ({
		path,
		methods: [method],
		requestBody: "buffered",
		fetch: async (request) => {
			if ((request.method || "GET").toUpperCase() !== method) return jsonResponse(405, { error: `Method ${request.method} not allowed` });
			try {
				return await handler(request, new URL(request.url, "http://localhost"));
			} catch (err) {
				return jsonResponse(500, { error: err instanceof Error ? err.message : String(err) });
			}
		}
	});
	return [
		wrap("GET", `${API_ROOT}/status`, async () => {
			const [registrySkills, state] = await Promise.all([deps.getRegistrySkills(), deps.store.getState()]);
			const local = await listLocalSkills(deps.skillsRoot, deps.store, registrySkills);
			const trackedList = Object.values(state.tracked);
			return jsonResponse(200, {
				totalLocal: local.length,
				enabledCount: local.filter((s) => s.enabled).length,
				trackedCount: trackedList.length,
				updatesAvailableCount: local.filter((s) => s.updateAvailable).length,
				lastGlobalCheckAt: state.lastGlobalCheckAt,
				checking: deps.checker.isChecking(),
				skillsDir: deps.skillsRoot
			});
		}),
		wrap("GET", `${API_ROOT}/skills`, async () => {
			const registrySkills = await deps.getRegistrySkills();
			return jsonResponse(200, {
				skills: await listLocalSkills(deps.skillsRoot, deps.store, registrySkills),
				skillsDir: deps.skillsRoot
			});
		}),
		wrap("GET", `${API_ROOT}/search`, async (_req, url) => {
			const q = url.searchParams.get("q") ?? "skill";
			const limit = Number(url.searchParams.get("limit") ?? "24") || 24;
			const trackedList = await deps.store.listTracked();
			const trackedByKey = /* @__PURE__ */ new Map();
			for (const rec of trackedList) trackedByKey.set(`${rec.source}/${rec.skillId}`, rec);
			return jsonResponse(200, {
				query: q,
				skills: await searchSkillsSh(q, limit, trackedByKey)
			});
		}),
		wrap("POST", `${API_ROOT}/install`, async (request) => {
			const body = await readJsonBody(request);
			const source = typeof body.source === "string" ? body.source.trim() : "";
			const skillId = typeof body.skillId === "string" ? body.skillId.trim() : "";
			if (!source || !skillId) return jsonResponse(400, { error: "Missing required fields: source, skillId" });
			const installed = await cloneAndInstallSkill(source, skillId, deps.skillsRoot);
			const now = Date.now();
			const record = {
				skillId,
				localName: installed.localName,
				source,
				repoSubpath: installed.repoSubpath,
				commitSha: installed.commitSha,
				latestCommitSha: installed.commitSha,
				localHash: installed.localHash,
				installedAt: now,
				lastCheckedAt: now,
				updateAvailable: false,
				installs: typeof body.installs === "number" ? body.installs : void 0
			};
			await deps.store.upsertTracked(record);
			deps.invalidateSkills();
			return jsonResponse(200, {
				ok: true,
				record,
				installedPath: installed.installedPath
			});
		}),
		wrap("POST", `${API_ROOT}/check-updates`, async () => {
			return jsonResponse(200, await deps.checker.checkAll());
		}),
		wrap("POST", `${API_ROOT}/update`, async (request) => {
			const body = await readJsonBody(request);
			if (body.all) {
				const result = await deps.checker.updateAll(deps.skillsRoot);
				deps.invalidateSkills();
				return jsonResponse(200, {
					ok: true,
					...result
				});
			}
			const localName = typeof body.localName === "string" ? body.localName.trim() : "";
			if (!localName) return jsonResponse(400, { error: "Missing localName or all: true" });
			const record = await deps.checker.updateSkill(localName, deps.skillsRoot);
			deps.invalidateSkills();
			return jsonResponse(200, {
				ok: true,
				record
			});
		}),
		wrap("POST", `${API_ROOT}/toggle`, async (request) => {
			const body = await readJsonBody(request);
			const name = typeof body.name === "string" ? body.name.trim() : "";
			if (!name || typeof body.enabled !== "boolean") return jsonResponse(400, { error: "Missing name or enabled boolean" });
			await toggleLocalSkill(deps.skillsRoot, name, body.enabled);
			deps.invalidateSkills();
			return jsonResponse(200, { ok: true });
		}),
		wrap("POST", `${API_ROOT}/delete`, async (request) => {
			const body = await readJsonBody(request);
			const name = typeof body.name === "string" ? body.name.trim() : "";
			if (!name) return jsonResponse(400, { error: "Missing name" });
			await trashLocalSkill(deps.skillsRoot, name, deps.store);
			deps.invalidateSkills();
			return jsonResponse(200, { ok: true });
		})
	];
}
//#endregion
//#region src/store.ts
function resolveDshHome() {
	const envHome = process.env.DSH_HOME?.trim();
	return envHome ? envHome : join(homedir(), ".dsh");
}
function resolveSkillsRoot(dshHome = resolveDshHome()) {
	return join(dshHome, "skills");
}
function resolveStateFile(dshHome = resolveDshHome()) {
	return join(dshHome, "dsh-skill-radar.json");
}
const EMPTY_STATE = {
	version: 1,
	tracked: {}
};
var RadarStore = class {
	filePath;
	state = {
		version: 1,
		tracked: {}
	};
	loaded = false;
	constructor(filePath = resolveStateFile()) {
		this.filePath = filePath;
	}
	async load() {
		if (this.loaded) return this.state;
		try {
			const raw = await readFile(this.filePath, "utf8");
			const parsed = JSON.parse(raw);
			this.state = {
				version: 1,
				lastGlobalCheckAt: typeof parsed.lastGlobalCheckAt === "number" ? parsed.lastGlobalCheckAt : void 0,
				tracked: parsed.tracked && typeof parsed.tracked === "object" ? parsed.tracked : {}
			};
		} catch {
			this.state = {
				...EMPTY_STATE,
				tracked: {}
			};
		}
		this.loaded = true;
		return this.state;
	}
	async save() {
		await mkdir(dirname(this.filePath), { recursive: true });
		const tmp = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
		await writeFile(tmp, JSON.stringify(this.state, null, 2), "utf8");
		await rename(tmp, this.filePath);
	}
	async getState() {
		return this.load();
	}
	async upsertTracked(record) {
		await this.load();
		this.state.tracked[record.localName] = record;
		await this.save();
	}
	async removeTracked(localName) {
		await this.load();
		if (localName in this.state.tracked) {
			delete this.state.tracked[localName];
			await this.save();
		}
	}
	async getTracked(localName) {
		await this.load();
		return this.state.tracked[localName];
	}
	async listTracked() {
		await this.load();
		return Object.values(this.state.tracked);
	}
	async setLastGlobalCheckAt(ts) {
		await this.load();
		this.state.lastGlobalCheckAt = ts;
		await this.save();
	}
};
//#endregion
//#region src/update-checker.ts
var UpdateChecker = class {
	store;
	running = false;
	constructor(store) {
		this.store = store;
	}
	isChecking() {
		return this.running;
	}
	async checkAll() {
		if (this.running) {
			const state = await this.store.getState();
			return {
				checked: 0,
				updatesAvailable: Object.values(state.tracked).filter((r) => r.updateAvailable).length,
				errors: [],
				lastGlobalCheckAt: state.lastGlobalCheckAt ?? Date.now()
			};
		}
		this.running = true;
		const errors = [];
		let checked = 0;
		try {
			const tracked = await this.store.listTracked();
			const byRepo = /* @__PURE__ */ new Map();
			for (const rec of tracked) {
				const list = byRepo.get(rec.source) ?? [];
				list.push(rec);
				byRepo.set(rec.source, list);
			}
			for (const [source, records] of byRepo.entries()) {
				let headSha;
				try {
					headSha = await fetchRemoteHeadSha(source);
				} catch (err) {
					const msg = err instanceof Error ? err.message : String(err);
					for (const rec of records) errors.push({
						localName: rec.localName,
						message: msg
					});
					continue;
				}
				for (const rec of records) {
					checked++;
					const now = Date.now();
					if (headSha === rec.commitSha) {
						await this.store.upsertTracked({
							...rec,
							lastCheckedAt: now,
							updateAvailable: false,
							latestCommitSha: headSha
						});
						continue;
					}
					try {
						const { commitSha, remoteHash } = await checkRemoteSkillHash(source, rec.repoSubpath);
						const hasUpdate = remoteHash !== rec.localHash;
						await this.store.upsertTracked({
							...rec,
							commitSha: hasUpdate ? rec.commitSha : commitSha,
							latestCommitSha: commitSha,
							lastCheckedAt: now,
							updateAvailable: hasUpdate
						});
					} catch (err) {
						const msg = err instanceof Error ? err.message : String(err);
						errors.push({
							localName: rec.localName,
							message: msg
						});
					}
				}
			}
			const now = Date.now();
			await this.store.setLastGlobalCheckAt(now);
			const updatesAvailable = (await this.store.listTracked()).filter((r) => r.updateAvailable).length;
			return {
				checked,
				updatesAvailable,
				errors,
				lastGlobalCheckAt: now
			};
		} finally {
			this.running = false;
		}
	}
	async updateSkill(localName, skillsRoot) {
		const rec = await this.store.getTracked(localName);
		if (!rec) throw new Error(`Skill "${localName}" is not tracked from skills.sh`);
		const installed = await cloneAndInstallSkill(rec.source, rec.skillId, skillsRoot, rec.localName);
		const now = Date.now();
		const next = {
			...rec,
			repoSubpath: installed.repoSubpath,
			commitSha: installed.commitSha,
			latestCommitSha: installed.commitSha,
			localHash: installed.localHash,
			lastCheckedAt: now,
			updateAvailable: false
		};
		await this.store.upsertTracked(next);
		return next;
	}
	async updateAll(skillsRoot) {
		const pending = (await this.store.listTracked()).filter((r) => r.updateAvailable);
		const updated = [];
		const errors = [];
		for (const rec of pending) try {
			await this.updateSkill(rec.localName, skillsRoot);
			updated.push(rec.localName);
		} catch (err) {
			errors.push({
				localName: rec.localName,
				message: err instanceof Error ? err.message : String(err)
			});
		}
		return {
			updated,
			errors
		};
	}
};
//#endregion
//#region src/index.ts
const name = "skill-radar";
const inject = ["skills"];
const Config = z.object({
	enabled: z.boolean().default(RADAR_CONFIG_DEFAULTS.enabled).volatile().description("启用技能雷达插件功能与路由"),
	autoCheckIntervalMinutes: z.number().min(5).max(1440).default(RADAR_CONFIG_DEFAULTS.autoCheckIntervalMinutes).volatile().description("自动检测 Skill 更新的时间间隔（分钟）"),
	showUpdateBanner: z.boolean().default(RADAR_CONFIG_DEFAULTS.showUpdateBanner).volatile().description("检测到更新时在面板顶部显示提醒横幅")
});
function apply(ctx, config) {
	const skillsRoot = resolveSkillsRoot();
	const store = new RadarStore();
	const checker = new UpdateChecker(store);
	ctx.inject(["connection"], (host) => {
		if (!config.enabled) return;
		const disposers = makeRadarFetchRoutes({
			skillsRoot,
			store,
			checker,
			getRegistrySkills: async () => {
				try {
					return await host.get("skills")?.list() ?? [];
				} catch {
					return [];
				}
			},
			invalidateSkills: () => {
				try {
					host.get("skills")?.invalidate?.();
				} catch {}
			}
		}).map((route) => host.connection.fetch.register(route));
		return () => {
			for (const dispose of disposers) dispose();
		};
	});
	ctx.effect(() => {
		if (!config.enabled) return () => {};
		const minutes = Number(config.autoCheckIntervalMinutes) || RADAR_CONFIG_DEFAULTS.autoCheckIntervalMinutes;
		if (minutes <= 0) return () => {};
		const initialTimer = setTimeout(() => {
			checker.checkAll().catch(() => {});
		}, 1e4);
		const intervalMs = Math.max(minutes, 5) * 60 * 1e3;
		const periodicTimer = setInterval(() => {
			checker.checkAll().catch(() => {});
		}, intervalMs);
		return () => {
			clearTimeout(initialTimer);
			clearInterval(periodicTimer);
		};
	}, "dsh-skill-radar: auto-check");
}
//#endregion
export { Config, apply, inject, name };

//# sourceMappingURL=index.js.map