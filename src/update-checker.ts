import { checkRemoteSkillHash, cloneAndInstallSkill, fetchRemoteHeadSha } from './git.ts'
import type { CheckUpdatesResult, TrackedSkillRecord } from './protocol.ts'
import type { RadarStore } from './store.ts'

export class UpdateChecker {
  private readonly store: RadarStore
  private running = false

  constructor(store: RadarStore) {
    this.store = store
  }

  isChecking(): boolean {
    return this.running
  }

  async checkAll(): Promise<CheckUpdatesResult> {
    if (this.running) {
      const state = await this.store.getState()
      const updatesAvailable = Object.values(state.tracked).filter((r) => r.updateAvailable).length
      return {
        checked: 0,
        updatesAvailable,
        errors: [],
        lastGlobalCheckAt: state.lastGlobalCheckAt ?? Date.now(),
      }
    }

    this.running = true
    const errors: Array<{ localName: string; message: string }> = []
    let checked = 0

    try {
      const tracked = await this.store.listTracked()
      const byRepo = new Map<string, TrackedSkillRecord[]>()
      for (const rec of tracked) {
        const list = byRepo.get(rec.source) ?? []
        list.push(rec)
        byRepo.set(rec.source, list)
      }

      for (const [source, records] of byRepo.entries()) {
        let headSha: string
        try {
          headSha = await fetchRemoteHeadSha(source)
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err)
          for (const rec of records) {
            errors.push({ localName: rec.localName, message: msg })
          }
          continue
        }

        for (const rec of records) {
          checked++
          const now = Date.now()
          if (headSha === rec.commitSha) {
            await this.store.upsertTracked({
              ...rec,
              lastCheckedAt: now,
              updateAvailable: false,
              latestCommitSha: headSha,
            })
            continue
          }

          try {
            const { commitSha, remoteHash } = await checkRemoteSkillHash(source, rec.repoSubpath)
            const hasUpdate = remoteHash !== rec.localHash
            await this.store.upsertTracked({
              ...rec,
              commitSha: hasUpdate ? rec.commitSha : commitSha,
              latestCommitSha: commitSha,
              lastCheckedAt: now,
              updateAvailable: hasUpdate,
            })
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err)
            errors.push({ localName: rec.localName, message: msg })
          }
        }
      }

      const now = Date.now()
      await this.store.setLastGlobalCheckAt(now)
      const updatedList = await this.store.listTracked()
      const updatesAvailable = updatedList.filter((r) => r.updateAvailable).length

      return {
        checked,
        updatesAvailable,
        errors,
        lastGlobalCheckAt: now,
      }
    } finally {
      this.running = false
    }
  }

  async updateSkill(localName: string, skillsRoot: string): Promise<TrackedSkillRecord> {
    const rec = await this.store.getTracked(localName)
    if (!rec) {
      throw new Error(`Skill "${localName}" is not tracked from skills.sh`)
    }
    const installed = await cloneAndInstallSkill(rec.source, rec.skillId, skillsRoot, rec.localName)
    const now = Date.now()
    const next: TrackedSkillRecord = {
      ...rec,
      repoSubpath: installed.repoSubpath,
      commitSha: installed.commitSha,
      latestCommitSha: installed.commitSha,
      localHash: installed.localHash,
      lastCheckedAt: now,
      updateAvailable: false,
    }
    await this.store.upsertTracked(next)
    return next
  }

  async updateAll(skillsRoot: string): Promise<{ updated: string[]; errors: Array<{ localName: string; message: string }> }> {
    const tracked = await this.store.listTracked()
    const pending = tracked.filter((r) => r.updateAvailable)
    const updated: string[] = []
    const errors: Array<{ localName: string; message: string }> = []

    for (const rec of pending) {
      try {
        await this.updateSkill(rec.localName, skillsRoot)
        updated.push(rec.localName)
      } catch (err) {
        errors.push({
          localName: rec.localName,
          message: err instanceof Error ? err.message : String(err),
        })
      }
    }

    return { updated, errors }
  }
}
