import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import type { RadarState, TrackedSkillRecord } from './protocol.ts'

export function resolveDshHome(): string {
  const envHome = process.env.DSH_HOME?.trim()
  return envHome ? envHome : join(homedir(), '.dsh')
}

export function resolveSkillsRoot(dshHome = resolveDshHome()): string {
  return join(dshHome, 'skills')
}

export function resolveStateFile(dshHome = resolveDshHome()): string {
  return join(dshHome, 'dsh-skill-radar.json')
}

const EMPTY_STATE: RadarState = {
  version: 1,
  tracked: {},
}

export class RadarStore {
  private readonly filePath: string
  private state: RadarState = { version: 1, tracked: {} }
  private loaded = false

  constructor(filePath = resolveStateFile()) {
    this.filePath = filePath
  }

  async load(): Promise<RadarState> {
    if (this.loaded) return this.state
    try {
      const raw = await readFile(this.filePath, 'utf8')
      const parsed = JSON.parse(raw) as Partial<RadarState>
      this.state = {
        version: 1,
        lastGlobalCheckAt: typeof parsed.lastGlobalCheckAt === 'number' ? parsed.lastGlobalCheckAt : undefined,
        tracked: parsed.tracked && typeof parsed.tracked === 'object' ? parsed.tracked : {},
      }
    } catch {
      this.state = { ...EMPTY_STATE, tracked: {} }
    }
    this.loaded = true
    return this.state
  }

  async save(): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true })
    const tmp = `${this.filePath}.${process.pid}.${Date.now()}.tmp`
    await writeFile(tmp, JSON.stringify(this.state, null, 2), 'utf8')
    await rename(tmp, this.filePath)
  }

  async getState(): Promise<RadarState> {
    return this.load()
  }

  async upsertTracked(record: TrackedSkillRecord): Promise<void> {
    await this.load()
    this.state.tracked[record.localName] = record
    await this.save()
  }

  async removeTracked(localName: string): Promise<void> {
    await this.load()
    if (localName in this.state.tracked) {
      delete this.state.tracked[localName]
      await this.save()
    }
  }

  async getTracked(localName: string): Promise<TrackedSkillRecord | undefined> {
    await this.load()
    return this.state.tracked[localName]
  }

  async listTracked(): Promise<TrackedSkillRecord[]> {
    await this.load()
    return Object.values(this.state.tracked)
  }

  async setLastGlobalCheckAt(ts: number): Promise<void> {
    await this.load()
    this.state.lastGlobalCheckAt = ts
    await this.save()
  }
}
