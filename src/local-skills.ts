import type { SkillSummary } from '@deepseek-ai/dsh-skill'
import { access, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { parseSkillFrontmatter } from './frontmatter.ts'
import type { LocalSkillItem, TrackedSkillRecord, TrashedSkillItem } from './protocol.ts'
import type { RadarStore } from './store.ts'

const DISABLED_DIR_NAME = '.disabled'
const TRASH_DIR_NAME = '.trash'

function parseSkillMarkdown(content: string, fallbackName: string): { name: string; description: string } {
  const parsed = parseSkillFrontmatter(content)
  return {
    name: parsed.name || fallbackName,
    description: parsed.description,
  }
}

async function scanDirectory(
  dir: string,
  enabled: boolean,
  trackedMap: Map<string, TrackedSkillRecord>,
): Promise<LocalSkillItem[]> {
  const results: LocalSkillItem[] = []
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return results
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (entry.name.startsWith('.')) continue
    const skillDir = join(dir, entry.name)
    const skillFile = join(skillDir, 'SKILL.md')
    let raw: string
    try {
      raw = await readFile(skillFile, 'utf8')
    } catch {
      continue
    }
    const meta = parseSkillMarkdown(raw, entry.name)
    const tracked = trackedMap.get(entry.name)
    results.push({
      name: entry.name,
      description: meta.description,
      path: skillDir,
      enabled,
      origin: tracked ? 'tracked' : 'dsh',
      tracked,
      updateAvailable: tracked?.updateAvailable ?? false,
    })
  }
  return results
}

function formatSourceLabel(source: string): string {
  switch (source) {
    case 'bundled':
      return 'DSH 预置'
    case 'runtime':
      return '运行时'
    case 'user-agents':
      return '~/.agents/skills'
    case 'user-dsh':
      return '~/.dsh/skills'
    case 'project-dsh':
      return '项目 .dsh'
    case 'project-agents':
      return '项目 .agents'
    default:
      return source
  }
}

export async function listLocalSkills(
  skillsRoot: string,
  store: RadarStore,
  registrySkills: readonly SkillSummary[] = [],
): Promise<LocalSkillItem[]> {
  const trackedList = await store.listTracked()
  const trackedMap = new Map<string, TrackedSkillRecord>()
  for (const rec of trackedList) {
    trackedMap.set(rec.localName, rec)
  }

  const [enabledItems, disabledItems] = await Promise.all([
    scanDirectory(skillsRoot, true, trackedMap),
    scanDirectory(join(skillsRoot, DISABLED_DIR_NAME), false, trackedMap),
  ])

  const all: LocalSkillItem[] = [...enabledItems, ...disabledItems]
  const seenNames = new Set(all.map((item) => item.name))

  for (const reg of registrySkills) {
    if (seenNames.has(reg.name)) continue
    seenNames.add(reg.name)
    const isBundled = reg.source === 'bundled' || reg.source === 'runtime'
    const resolvedPath =
      reg.path ||
      (reg.resourceBase?.kind === 'directory' ? reg.resourceBase.path : reg.provider || '内置技能')
    all.push({
      name: reg.name,
      description: reg.description || '',
      path: resolvedPath,
      enabled: true,
      origin: isBundled ? 'builtin' : 'external',
      sourceLabel: formatSourceLabel(reg.source),
      readonly: true,
      updateAvailable: false,
    })
  }

  const originWeight = (origin: LocalSkillItem['origin']): number => {
    switch (origin) {
      case 'tracked':
        return 0
      case 'dsh':
        return 1
      case 'external':
        return 2
      case 'builtin':
        return 3
    }
  }

  all.sort((a, b) => {
    const owA = originWeight(a.origin)
    const owB = originWeight(b.origin)
    if (owA !== owB) return owA - owB
    if (a.updateAvailable !== b.updateAvailable) return a.updateAvailable ? -1 : 1
    if (a.enabled !== b.enabled) return a.enabled ? -1 : 1
    return a.name.localeCompare(b.name)
  })
  return all
}

export async function toggleLocalSkill(skillsRoot: string, name: string, enabled: boolean): Promise<void> {
  const safeName = name.replace(/[/\\]/g, '')
  const activePath = join(skillsRoot, safeName)
  const disabledRoot = join(skillsRoot, DISABLED_DIR_NAME)
  const disabledPath = join(disabledRoot, safeName)

  if (enabled) {
    await mkdir(skillsRoot, { recursive: true })
    await rename(disabledPath, activePath)
  } else {
    await mkdir(disabledRoot, { recursive: true })
    await rename(activePath, disabledPath)
  }
}

interface TrashMeta {
  name: string
  trashedAt: number
  wasEnabled: boolean
  tracked?: TrackedSkillRecord
}

function sanitizeTrashId(id: string): string {
  const safeId = id.replace(/[/\\]/g, '').trim()
  if (!safeId || safeId === '.' || safeId === '..' || safeId.startsWith('.')) {
    throw new Error('Invalid trash item id')
  }
  return safeId
}

function parseFallbackTrashName(id: string): { name: string; trashedAt?: number } {
  const match = /^(.+)-(\d{13,})$/.exec(id)
  if (match) {
    return { name: match[1], trashedAt: Number(match[2]) }
  }
  return { name: id }
}

async function readTrashMeta(trashRoot: string, id: string, dirPath: string): Promise<TrashMeta> {
  const metaPath = join(trashRoot, `${id}.meta.json`)
  try {
    const raw = await readFile(metaPath, 'utf8')
    const parsed = JSON.parse(raw) as Partial<TrashMeta>
    if (typeof parsed.name === 'string' && parsed.name.trim()) {
      return {
        name: parsed.name.trim(),
        trashedAt: typeof parsed.trashedAt === 'number' ? parsed.trashedAt : Date.now(),
        wasEnabled: typeof parsed.wasEnabled === 'boolean' ? parsed.wasEnabled : true,
        tracked: parsed.tracked,
      }
    }
  } catch {
    // fallback to folder name & stat
  }
  const fallback = parseFallbackTrashName(id)
  let mtimeMs = Date.now()
  try {
    const st = await stat(dirPath)
    mtimeMs = st.mtimeMs
  } catch {
    // ignore
  }
  return {
    name: fallback.name,
    trashedAt: fallback.trashedAt ?? mtimeMs,
    wasEnabled: true,
  }
}

async function exists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath)
    return true
  } catch {
    return false
  }
}

export async function trashLocalSkill(skillsRoot: string, name: string, store: RadarStore): Promise<void> {
  const safeName = name.replace(/[/\\]/g, '')
  const activePath = join(skillsRoot, safeName)
  const disabledPath = join(skillsRoot, DISABLED_DIR_NAME, safeName)
  const trashRoot = join(skillsRoot, TRASH_DIR_NAME)
  const trashedAt = Date.now()
  const trashId = `${safeName}-${trashedAt}`
  const trashDest = join(trashRoot, trashId)

  await mkdir(trashRoot, { recursive: true })
  let wasEnabled = true
  try {
    await rename(activePath, trashDest)
  } catch {
    wasEnabled = false
    await rename(disabledPath, trashDest)
  }

  const tracked = await store.getTracked(safeName)
  const meta: TrashMeta = {
    name: safeName,
    trashedAt,
    wasEnabled,
    ...(tracked ? { tracked } : {}),
  }
  await writeFile(join(trashRoot, `${trashId}.meta.json`), JSON.stringify(meta, null, 2), 'utf8')
  await store.removeTracked(safeName)
}

export async function listTrashedSkills(skillsRoot: string): Promise<TrashedSkillItem[]> {
  const trashRoot = join(skillsRoot, TRASH_DIR_NAME)
  let entries
  try {
    entries = await readdir(trashRoot, { withFileTypes: true })
  } catch {
    return []
  }

  const items: TrashedSkillItem[] = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (entry.name.startsWith('.')) continue
    const skillDir = join(trashRoot, entry.name)
    const meta = await readTrashMeta(trashRoot, entry.name, skillDir)
    let description = ''
    try {
      const raw = await readFile(join(skillDir, 'SKILL.md'), 'utf8')
      description = parseSkillMarkdown(raw, meta.name).description
    } catch {
      // SKILL.md may be missing; still show in trash
    }
    items.push({
      id: entry.name,
      name: meta.name,
      description,
      path: skillDir,
      trashedAt: meta.trashedAt,
      wasEnabled: meta.wasEnabled,
      tracked: meta.tracked,
    })
  }

  items.sort((a, b) => {
    if (b.trashedAt !== a.trashedAt) return b.trashedAt - a.trashedAt
    return a.name.localeCompare(b.name)
  })
  return items
}

export async function restoreTrashedSkill(
  skillsRoot: string,
  id: string,
  store: RadarStore,
): Promise<{ name: string; enabled: boolean }> {
  const safeId = sanitizeTrashId(id)
  const trashRoot = join(skillsRoot, TRASH_DIR_NAME)
  const trashDir = join(trashRoot, safeId)
  if (!(await exists(trashDir))) {
    throw new Error('回收站中未找到该 Skill')
  }

  const meta = await readTrashMeta(trashRoot, safeId, trashDir)
  const safeName = meta.name.replace(/[/\\]/g, '').trim()
  if (!safeName || safeName === '.' || safeName === '..' || safeName.startsWith('.')) {
    throw new Error('无效的 Skill 名称')
  }

  const activePath = join(skillsRoot, safeName)
  const disabledPath = join(skillsRoot, DISABLED_DIR_NAME, safeName)
  if ((await exists(activePath)) || (await exists(disabledPath))) {
    throw new Error(`技能 "${safeName}" 已存在，请先删除或移除现有技能后再恢复`)
  }

  const targetPath = meta.wasEnabled ? activePath : disabledPath
  await mkdir(dirname(targetPath), { recursive: true })
  await rename(trashDir, targetPath)
  await rm(join(trashRoot, `${safeId}.meta.json`), { force: true })

  if (meta.tracked) {
    await store.upsertTracked({
      ...meta.tracked,
      localName: safeName,
    })
  }

  return { name: safeName, enabled: meta.wasEnabled }
}

export async function deleteTrashedSkill(skillsRoot: string, id: string): Promise<void> {
  const safeId = sanitizeTrashId(id)
  const trashRoot = join(skillsRoot, TRASH_DIR_NAME)
  const trashDir = join(trashRoot, safeId)
  if (!(await exists(trashDir))) {
    throw new Error('回收站中未找到该 Skill')
  }
  await rm(trashDir, { recursive: true, force: true })
  await rm(join(trashRoot, `${safeId}.meta.json`), { force: true })
}

export async function emptyTrash(skillsRoot: string): Promise<{ count: number }> {
  const trashRoot = join(skillsRoot, TRASH_DIR_NAME)
  let entries
  try {
    entries = await readdir(trashRoot, { withFileTypes: true })
  } catch {
    return { count: 0 }
  }
  const count = entries.filter((e) => e.isDirectory() && !e.name.startsWith('.')).length
  await rm(trashRoot, { recursive: true, force: true })
  return { count }
}
