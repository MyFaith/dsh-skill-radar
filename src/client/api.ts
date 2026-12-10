import {
  API_ROOT,
  type CheckUpdatesResult,
  type LocalSkillItem,
  type RadarStatus,
  type RemoteSkillItem,
  type TrashedSkillItem,
} from '../protocol.ts'

function resolveApiUrl(path: string): string {
  if (!path.startsWith('/') || typeof document === 'undefined') return path
  try {
    return new URL(path.slice(1), document.baseURI).href
  } catch {
    return path
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(resolveApiUrl(url), {
    credentials: 'same-origin',
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`)
  }
  return data
}

export class SkillRadarApi {
  getStatus(): Promise<RadarStatus> {
    return requestJson<RadarStatus>(`${API_ROOT}/status`)
  }

  getLocalSkills(): Promise<{ skills: LocalSkillItem[]; skillsDir: string }> {
    return requestJson<{ skills: LocalSkillItem[]; skillsDir: string }>(`${API_ROOT}/skills`)
  }

  getSkillDoc(name: string, file = 'SKILL.md'): Promise<{ name: string; file?: string; content: string; path?: string }> {
    return requestJson<{ name: string; file?: string; content: string; path?: string }>(
      `${API_ROOT}/skill-doc?name=${encodeURIComponent(name)}&file=${encodeURIComponent(file)}`,
    )
  }

  searchSkillsSh(query: string, limit = 24): Promise<{ query: string; skills: RemoteSkillItem[] }> {
    const q = encodeURIComponent(query.trim() || 'skill')
    return requestJson<{ query: string; skills: RemoteSkillItem[] }>(`${API_ROOT}/search?q=${q}&limit=${limit}`)
  }

  installSkill(source: string, skillId: string, installs?: number): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(`${API_ROOT}/install`, {
      method: 'POST',
      body: JSON.stringify({ source, skillId, installs }),
    })
  }

  inspectRepoSkills(source: string): Promise<{
    source: string
    skills: Array<{ skillId: string; description: string; repoSubpath: string; content: string; installed: boolean }>
  }> {
    return requestJson(`${API_ROOT}/inspect-repo`, {
      method: 'POST',
      body: JSON.stringify({ source }),
    })
  }

  installRepoSkills(source: string, skillIds?: string[]): Promise<{ ok: boolean; count: number; installed: string[] }> {
    return requestJson<{ ok: boolean; count: number; installed: string[] }>(`${API_ROOT}/install-repo`, {
      method: 'POST',
      body: JSON.stringify({ source, skillIds }),
    })
  }

  checkUpdates(): Promise<CheckUpdatesResult> {
    return requestJson<CheckUpdatesResult>(`${API_ROOT}/check-updates`, {
      method: 'POST',
      body: '{}',
    })
  }

  updateSkill(localName: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(`${API_ROOT}/update`, {
      method: 'POST',
      body: JSON.stringify({ localName }),
    })
  }

  updateAll(): Promise<{ ok: boolean; updated: string[]; errors: Array<{ localName: string; message: string }> }> {
    return requestJson(`${API_ROOT}/update`, {
      method: 'POST',
      body: JSON.stringify({ all: true }),
    })
  }

  toggleSkill(name: string, enabled: boolean): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(`${API_ROOT}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ name, enabled }),
    })
  }

  deleteSkill(name: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(`${API_ROOT}/delete`, {
      method: 'POST',
      body: JSON.stringify({ name }),
    })
  }

  getTrash(): Promise<{ skills: TrashedSkillItem[] }> {
    return requestJson<{ skills: TrashedSkillItem[] }>(`${API_ROOT}/trash`)
  }

  restoreFromTrash(id: string): Promise<{ ok: boolean; name: string; enabled: boolean }> {
    return requestJson<{ ok: boolean; name: string; enabled: boolean }>(`${API_ROOT}/trash/restore`, {
      method: 'POST',
      body: JSON.stringify({ id }),
    })
  }

  deleteFromTrash(id: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(`${API_ROOT}/trash/delete`, {
      method: 'POST',
      body: JSON.stringify({ id }),
    })
  }

  emptyTrash(): Promise<{ ok: boolean; count: number }> {
    return requestJson<{ ok: boolean; count: number }>(`${API_ROOT}/trash/empty`, {
      method: 'POST',
      body: '{}',
    })
  }
}
