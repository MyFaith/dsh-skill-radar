import { isValidGithubRepo } from './git.ts'
import type { RemoteSkillItem, TrackedSkillRecord } from './protocol.ts'

export interface SkillsShRawItem {
  id: string
  source: string
  skillId: string
  name: string
  installs: number
}

interface SkillsShResponse {
  query: string
  skills: SkillsShRawItem[]
  count: number
}

export async function searchSkillsSh(
  query: string,
  limit = 24,
  trackedByKey: Map<string, TrackedSkillRecord> = new Map(),
): Promise<RemoteSkillItem[]> {
  const normalized = query.trim() || 'skill'
  if (normalized.length < 2) {
    return []
  }

  const url = `https://skills.sh/api/search?q=${encodeURIComponent(normalized)}&limit=${Math.min(Math.max(limit, 1), 50)}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12_000)

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        accept: 'application/json',
        'user-agent': 'dsh-skill-radar/0.1.0',
      },
    })
    if (!res.ok) {
      throw new Error(`skills.sh returned HTTP ${res.status}`)
    }
    const data = (await res.json()) as SkillsShResponse
    const items = Array.isArray(data.skills) ? data.skills : []

    return items
      .filter((item) => isValidGithubRepo(item.source))
      .map((item) => {
        const key = `${item.source}/${item.skillId}`
        const tracked = trackedByKey.get(key)
        const isInstalled = Boolean(tracked)
        return {
          id: item.id || key,
          source: item.source,
          skillId: item.skillId,
          name: item.name || item.skillId,
          installs: typeof item.installs === 'number' ? item.installs : 0,
          installed: isInstalled,
          updateAvailable: tracked?.updateAvailable ?? false,
          localName: tracked?.localName,
          githubSupported: true,
        }
      })
  } finally {
    clearTimeout(timer)
  }
}
