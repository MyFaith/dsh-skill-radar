import { readFile } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import type { ConnectionFetchRoute } from '@deepseek-ai/dsh-client-connection'
import type { SkillSummary } from '@deepseek-ai/dsh-skill'
import { cloneAndInstallAllRepoSkills, cloneAndInstallSkill, inspectRepoSkills } from './git.ts'
import {
  deleteTrashedSkill,
  emptyTrash,
  listLocalSkills,
  listTrashedSkills,
  restoreTrashedSkill,
  toggleLocalSkill,
  trashLocalSkill,
} from './local-skills.ts'
import { API_ROOT, type RadarStatus, type TrackedSkillRecord } from './protocol.ts'
import { searchSkillsSh } from './skills-sh.ts'
import type { RadarStore } from './store.ts'
import type { UpdateChecker } from './update-checker.ts'

function jsonResponse(status: number, payload: unknown): Response {
  return Response.json(payload, {
    status,
    headers: { 'cache-control': 'no-store' },
  })
}

async function readJsonBody<T extends Record<string, unknown>>(request: Request): Promise<T> {
  const text = (await request.text()).trim()
  if (!text) return {} as T
  return JSON.parse(text) as T
}

export interface RadarRouteDeps {
  skillsRoot: string
  store: RadarStore
  checker: UpdateChecker
  getRegistrySkills: () => Promise<readonly SkillSummary[]>
  getRegistrySkillContent: (name: string) => Promise<string | undefined>
  invalidateSkills: () => void
}

export function makeRadarFetchRoutes(deps: RadarRouteDeps): ConnectionFetchRoute[] {
  const wrap = (
    method: 'GET' | 'POST',
    path: string,
    handler: (request: Request, url: URL) => Promise<Response>,
  ): ConnectionFetchRoute => ({
    path,
    methods: [method],
    requestBody: 'buffered',
    fetch: async (request) => {
      if ((request.method || 'GET').toUpperCase() !== method) {
        return jsonResponse(405, { error: `Method ${request.method} not allowed` })
      }
      try {
        const url = new URL(request.url, 'http://localhost')
        return await handler(request, url)
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        return jsonResponse(500, { error: message })
      }
    },
  })

  return [
    wrap('GET', `${API_ROOT}/status`, async () => {
      const [registrySkills, state, trashed] = await Promise.all([
        deps.getRegistrySkills(),
        deps.store.getState(),
        listTrashedSkills(deps.skillsRoot),
      ])
      const local = await listLocalSkills(deps.skillsRoot, deps.store, registrySkills)
      const trackedList = Object.values(state.tracked)
      const status: RadarStatus = {
        totalLocal: local.length,
        enabledCount: local.filter((s) => s.enabled).length,
        trackedCount: trackedList.length,
        updatesAvailableCount: local.filter((s) => s.updateAvailable).length,
        trashCount: trashed.length,
        lastGlobalCheckAt: state.lastGlobalCheckAt,
        checking: deps.checker.isChecking(),
        skillsDir: deps.skillsRoot,
      }
      return jsonResponse(200, status)
    }),

    wrap('GET', `${API_ROOT}/skills`, async () => {
      const registrySkills = await deps.getRegistrySkills()
      const items = await listLocalSkills(deps.skillsRoot, deps.store, registrySkills)
      return jsonResponse(200, { skills: items, skillsDir: deps.skillsRoot })
    }),

    wrap('GET', `${API_ROOT}/skill-doc`, async (_req, url) => {
      const name = (url.searchParams.get('name') ?? '').trim().replace(/[/\\]/g, '')
      const relFile = (url.searchParams.get('file') ?? 'SKILL.md').trim().replace(/\\/g, '/')
      if (!name) {
        return jsonResponse(400, { error: 'Missing skill name' })
      }
      if (relFile.startsWith('/') || relFile.includes('..') || relFile.includes('\0')) {
        return jsonResponse(400, { error: 'Invalid relative file path' })
      }

      const roots = [
        join(deps.skillsRoot, name),
        join(deps.skillsRoot, '.disabled', name),
      ]
      for (const rootDir of roots) {
        const resolvedRoot = resolve(rootDir)
        const target = resolve(resolvedRoot, relFile)
        if (target !== resolvedRoot && !target.startsWith(resolvedRoot + sep)) {
          continue
        }
        try {
          const content = await readFile(target, 'utf8')
          return jsonResponse(200, { name, file: relFile, content, path: target })
        } catch {
          // try next
        }
      }

      if (relFile === 'SKILL.md') {
        const fromRegistry = await deps.getRegistrySkillContent(name)
        if (fromRegistry !== undefined) {
          return jsonResponse(200, { name, file: relFile, content: fromRegistry })
        }
      }
      return jsonResponse(404, { error: `${relFile} not found for "${name}"` })
    }),

    wrap('GET', `${API_ROOT}/search`, async (_req, url) => {
      const q = url.searchParams.get('q') ?? 'skill'
      const limit = Number(url.searchParams.get('limit') ?? '24') || 24
      const trackedList = await deps.store.listTracked()
      const trackedByKey = new Map<string, TrackedSkillRecord>()
      for (const rec of trackedList) {
        trackedByKey.set(`${rec.source}/${rec.skillId}`, rec)
      }
      const results = await searchSkillsSh(q, limit, trackedByKey)
      return jsonResponse(200, { query: q, skills: results })
    }),

    wrap('POST', `${API_ROOT}/install`, async (request) => {
      const body = await readJsonBody<{ source?: string; skillId?: string; installs?: number }>(request)
      const source = typeof body.source === 'string' ? body.source.trim() : ''
      const skillId = typeof body.skillId === 'string' ? body.skillId.trim() : ''
      if (!source || !skillId) {
        return jsonResponse(400, { error: 'Missing required fields: source, skillId' })
      }

      const installed = await cloneAndInstallSkill(source, skillId, deps.skillsRoot)
      const now = Date.now()
      const record: TrackedSkillRecord = {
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
        installs: typeof body.installs === 'number' ? body.installs : undefined,
      }
      await deps.store.upsertTracked(record)
      deps.invalidateSkills()
      return jsonResponse(200, { ok: true, record, installedPath: installed.installedPath })
    }),

    wrap('POST', `${API_ROOT}/inspect-repo`, async (request) => {
      const body = await readJsonBody<{ source?: string }>(request)
      const source = typeof body.source === 'string' ? body.source.trim() : ''
      if (!source) {
        return jsonResponse(400, { error: 'Missing required field: source' })
      }
      const [previews, trackedList] = await Promise.all([
        inspectRepoSkills(source),
        deps.store.listTracked(),
      ])
      const installedIds = new Set(
        trackedList.filter((r) => r.source === source).map((r) => r.skillId),
      )
      return jsonResponse(200, {
        source,
        skills: previews.map((p) => ({
          ...p,
          installed: installedIds.has(p.skillId),
        })),
      })
    }),

    wrap('POST', `${API_ROOT}/install-repo`, async (request) => {
      const body = await readJsonBody<{ source?: string; skillIds?: string[] }>(request)
      const source = typeof body.source === 'string' ? body.source.trim() : ''
      if (!source) {
        return jsonResponse(400, { error: 'Missing required field: source' })
      }
      const skillIds = Array.isArray(body.skillIds)
        ? body.skillIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        : undefined

      const installedList = await cloneAndInstallAllRepoSkills(source, deps.skillsRoot, skillIds)
      const now = Date.now()
      for (const item of installedList) {
        const record: TrackedSkillRecord = {
          skillId: item.skillId,
          localName: item.localName,
          source,
          repoSubpath: item.repoSubpath,
          commitSha: item.commitSha,
          latestCommitSha: item.commitSha,
          localHash: item.localHash,
          installedAt: now,
          lastCheckedAt: now,
          updateAvailable: false,
        }
        await deps.store.upsertTracked(record)
      }
      deps.invalidateSkills()
      return jsonResponse(200, {
        ok: true,
        count: installedList.length,
        installed: installedList.map((i) => i.localName),
      })
    }),

    wrap('POST', `${API_ROOT}/check-updates`, async () => {
      const result = await deps.checker.checkAll()
      return jsonResponse(200, result)
    }),

    wrap('POST', `${API_ROOT}/update`, async (request) => {
      const body = await readJsonBody<{ localName?: string; all?: boolean }>(request)
      if (body.all) {
        const result = await deps.checker.updateAll(deps.skillsRoot)
        deps.invalidateSkills()
        return jsonResponse(200, { ok: true, ...result })
      }
      const localName = typeof body.localName === 'string' ? body.localName.trim() : ''
      if (!localName) {
        return jsonResponse(400, { error: 'Missing localName or all: true' })
      }
      const record = await deps.checker.updateSkill(localName, deps.skillsRoot)
      deps.invalidateSkills()
      return jsonResponse(200, { ok: true, record })
    }),

    wrap('POST', `${API_ROOT}/toggle`, async (request) => {
      const body = await readJsonBody<{ name?: string; enabled?: boolean }>(request)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      if (!name || typeof body.enabled !== 'boolean') {
        return jsonResponse(400, { error: 'Missing name or enabled boolean' })
      }
      await toggleLocalSkill(deps.skillsRoot, name, body.enabled)
      deps.invalidateSkills()
      return jsonResponse(200, { ok: true })
    }),

    wrap('POST', `${API_ROOT}/delete`, async (request) => {
      const body = await readJsonBody<{ name?: string }>(request)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      if (!name) {
        return jsonResponse(400, { error: 'Missing name' })
      }
      await trashLocalSkill(deps.skillsRoot, name, deps.store)
      deps.invalidateSkills()
      return jsonResponse(200, { ok: true })
    }),

    wrap('GET', `${API_ROOT}/trash`, async () => {
      const skills = await listTrashedSkills(deps.skillsRoot)
      return jsonResponse(200, { skills })
    }),

    wrap('POST', `${API_ROOT}/trash/restore`, async (request) => {
      const body = await readJsonBody<{ id?: string }>(request)
      const id = typeof body.id === 'string' ? body.id.trim() : ''
      if (!id) {
        return jsonResponse(400, { error: 'Missing id' })
      }
      const result = await restoreTrashedSkill(deps.skillsRoot, id, deps.store)
      deps.invalidateSkills()
      return jsonResponse(200, { ok: true, ...result })
    }),

    wrap('POST', `${API_ROOT}/trash/delete`, async (request) => {
      const body = await readJsonBody<{ id?: string }>(request)
      const id = typeof body.id === 'string' ? body.id.trim() : ''
      if (!id) {
        return jsonResponse(400, { error: 'Missing id' })
      }
      await deleteTrashedSkill(deps.skillsRoot, id)
      return jsonResponse(200, { ok: true })
    }),

    wrap('POST', `${API_ROOT}/trash/empty`, async () => {
      const result = await emptyTrash(deps.skillsRoot)
      return jsonResponse(200, { ok: true, ...result })
    }),
  ]
}
