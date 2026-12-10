import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { parseSkillFrontmatter } from './frontmatter.ts'
import {
  deleteTrashedSkill,
  emptyTrash,
  listLocalSkills,
  listTrashedSkills,
  restoreTrashedSkill,
  toggleLocalSkill,
  trashLocalSkill,
} from './local-skills.ts'
import { RadarStore } from './store.ts'

const tempDirs: string[] = []

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-skill-radar-test-'))
  tempDirs.push(dir)
  return dir
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    await rm(dir, { recursive: true, force: true })
  }
})

describe('RadarStore & local skills', () => {
  it('persists tracked skills and reads them back', async () => {
    const dir = await makeTempDir()
    const stateFile = join(dir, 'state.json')
    const store = new RadarStore(stateFile)

    await store.upsertTracked({
      skillId: 'vercel-react-best-practices',
      localName: 'vercel-react-best-practices',
      source: 'vercel-labs/agent-skills',
      repoSubpath: 'skills/vercel-react-best-practices',
      commitSha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      localHash: 'hash1',
      installedAt: 1000,
      lastCheckedAt: 1000,
      updateAvailable: true,
    })

    const store2 = new RadarStore(stateFile)
    const loaded = await store2.getTracked('vercel-react-best-practices')
    expect(loaded?.source).toBe('vercel-labs/agent-skills')
    expect(loaded?.updateAvailable).toBe(true)
  })

  it('lists, toggles, and trashes local skills', async () => {
    const dir = await makeTempDir()
    const skillsRoot = join(dir, 'skills')
    const store = new RadarStore(join(dir, 'state.json'))

    await mkdir(join(skillsRoot, 'demo-skill'), { recursive: true })
    await writeFile(
      join(skillsRoot, 'demo-skill', 'SKILL.md'),
      '---\nname: demo-skill\ndescription: A demo skill\n---\nHello\n',
      'utf8',
    )

    let items = await listLocalSkills(skillsRoot, store)
    expect(items).toHaveLength(1)
    expect(items[0].enabled).toBe(true)
    expect(items[0].description).toBe('A demo skill')

    await toggleLocalSkill(skillsRoot, 'demo-skill', false)
    items = await listLocalSkills(skillsRoot, store)
    expect(items).toHaveLength(1)
    expect(items[0].enabled).toBe(false)

    await toggleLocalSkill(skillsRoot, 'demo-skill', true)
    items = await listLocalSkills(skillsRoot, store)
    expect(items[0].enabled).toBe(true)

    await trashLocalSkill(skillsRoot, 'demo-skill', store)
    items = await listLocalSkills(skillsRoot, store)
    expect(items).toHaveLength(0)
  })

  it('parses multiline YAML block scalar descriptions', () => {
    const md = [
      '---',
      'name: academy-guide',
      'description: >',
      '  First line of description',
      '  and second line.',
      'license: MIT',
      '---',
    ].join('\n')
    expect(parseSkillFrontmatter(md)).toEqual({
      name: 'academy-guide',
      description: 'First line of description and second line.',
    })

    const mdPipe = [
      '---',
      'name: claude-api',
      'description: |-',
      '  Build with Claude API.',
      '---',
    ].join('\n')
    expect(parseSkillFrontmatter(mdPipe)).toEqual({
      name: 'claude-api',
      description: 'Build with Claude API.',
    })
  })

  it('lists, restores, permanently deletes, and empties trash', async () => {
    const dir = await makeTempDir()
    const skillsRoot = join(dir, 'skills')
    const store = new RadarStore(join(dir, 'state.json'))

    // Create an enabled tracked skill and a disabled local skill
    await mkdir(join(skillsRoot, 'tracked-skill'), { recursive: true })
    await writeFile(
      join(skillsRoot, 'tracked-skill', 'SKILL.md'),
      '---\nname: tracked-skill\ndescription: Tracked skill\n---\n',
      'utf8',
    )
    await store.upsertTracked({
      skillId: 'tracked-skill',
      localName: 'tracked-skill',
      source: 'acme/skills',
      repoSubpath: '.',
      commitSha: '1111111111111111111111111111111111111111',
      localHash: 'abc',
      installedAt: 1000,
      lastCheckedAt: 1000,
      updateAvailable: false,
    })

    await mkdir(join(skillsRoot, '.disabled', 'disabled-skill'), { recursive: true })
    await writeFile(
      join(skillsRoot, '.disabled', 'disabled-skill', 'SKILL.md'),
      '---\nname: disabled-skill\ndescription: Disabled skill\n---\n',
      'utf8',
    )

    // Trash both
    await trashLocalSkill(skillsRoot, 'tracked-skill', store)
    await trashLocalSkill(skillsRoot, 'disabled-skill', store)

    expect(await listLocalSkills(skillsRoot, store)).toHaveLength(0)
    expect(await store.getTracked('tracked-skill')).toBeUndefined()

    const trashed = await listTrashedSkills(skillsRoot)
    expect(trashed).toHaveLength(2)
    const trashedTracked = trashed.find((t) => t.name === 'tracked-skill')!
    const trashedDisabled = trashed.find((t) => t.name === 'disabled-skill')!
    expect(trashedTracked.wasEnabled).toBe(true)
    expect(trashedTracked.tracked?.source).toBe('acme/skills')
    expect(trashedDisabled.wasEnabled).toBe(false)

    // Restore both and verify enabled state & tracked record are restored
    const r1 = await restoreTrashedSkill(skillsRoot, trashedTracked.id, store)
    expect(r1).toEqual({ name: 'tracked-skill', enabled: true })
    const r2 = await restoreTrashedSkill(skillsRoot, trashedDisabled.id, store)
    expect(r2).toEqual({ name: 'disabled-skill', enabled: false })

    const restoredLocal = await listLocalSkills(skillsRoot, store)
    expect(restoredLocal).toHaveLength(2)
    expect(restoredLocal.find((s) => s.name === 'tracked-skill')?.origin).toBe('tracked')
    expect(restoredLocal.find((s) => s.name === 'disabled-skill')?.enabled).toBe(false)
    expect(await listTrashedSkills(skillsRoot)).toHaveLength(0)

    // Conflict check on restore
    await mkdir(join(skillsRoot, '.trash', 'tracked-skill-1700000000000'), { recursive: true })
    await writeFile(
      join(skillsRoot, '.trash', 'tracked-skill-1700000000000', 'SKILL.md'),
      '---\nname: tracked-skill\ndescription: Duplicate\n---\n',
      'utf8',
    )
    await expect(restoreTrashedSkill(skillsRoot, 'tracked-skill-1700000000000', store)).rejects.toThrow(/已存在/)

    // Permanent delete single item
    await deleteTrashedSkill(skillsRoot, 'tracked-skill-1700000000000')
    expect(await listTrashedSkills(skillsRoot)).toHaveLength(0)

    // Trash again and empty trash
    await trashLocalSkill(skillsRoot, 'tracked-skill', store)
    await trashLocalSkill(skillsRoot, 'disabled-skill', store)
    expect(await listTrashedSkills(skillsRoot)).toHaveLength(2)

    const emptyRes = await emptyTrash(skillsRoot)
    expect(emptyRes.count).toBe(2)
    expect(await listTrashedSkills(skillsRoot)).toHaveLength(0)
    expect(await emptyTrash(skillsRoot)).toEqual({ count: 0 })
  })
})
