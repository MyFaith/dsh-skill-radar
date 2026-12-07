import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { parseSkillFrontmatter } from './frontmatter.ts'
import { listLocalSkills, toggleLocalSkill, trashLocalSkill } from './local-skills.ts'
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
})
