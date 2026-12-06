import type { SkillSummary } from '@deepseek-ai/dsh-skill'
import { mkdir, readdir, readFile, rename } from 'node:fs/promises'
import { join } from 'node:path'
import type { LocalSkillItem, TrackedSkillRecord } from './protocol.ts'
import type { RadarStore } from './store.ts'

const DISABLED_DIR_NAME = '.disabled'
const TRASH_DIR_NAME = '.trash'

function parseSkillMarkdown(content: string, fallbackName: string): { name: string; description: string } {
  const fm = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)
  if (!fm) {
    return { name: fallbackName, description: '' }
  }
  const block = fm[1]
  const nameMatch = block.match(/^name:\s*['"]?([^\r\n'"]+)['"]?\s*$/m)
  const descMatch = block.match(/^description:\s*['"]?([^\r\n'"]+)['"]?\s*$/m)
  return {
    name: nameMatch?.[1]?.trim() || fallbackName,
    description: descMatch?.[1]?.trim() || '',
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

export async function trashLocalSkill(skillsRoot: string, name: string, store: RadarStore): Promise<void> {
  const safeName = name.replace(/[/\\]/g, '')
  const activePath = join(skillsRoot, safeName)
  const disabledPath = join(skillsRoot, DISABLED_DIR_NAME, safeName)
  const trashRoot = join(skillsRoot, TRASH_DIR_NAME)
  const trashDest = join(trashRoot, `${safeName}-${Date.now()}`)

  await mkdir(trashRoot, { recursive: true })
  try {
    await rename(activePath, trashDest)
  } catch {
    await rename(disabledPath, trashDest)
  }
  await store.removeTracked(safeName)
}
