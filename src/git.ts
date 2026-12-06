import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, relative } from 'node:path'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const GITHUB_REPO_RE = /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/

export function isValidGithubRepo(source: string): boolean {
  return GITHUB_REPO_RE.test(source.trim())
}

function githubUrl(source: string): string {
  return `https://github.com/${source.trim()}.git`
}

async function runGit(args: string[], cwd?: string, timeoutMs = 30_000): Promise<string> {
  const { stdout } = await execFileAsync('git', args, {
    cwd,
    timeout: timeoutMs,
    maxBuffer: 8 * 1024 * 1024,
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
    },
  })
  return stdout.trim()
}

export async function fetchRemoteHeadSha(source: string): Promise<string> {
  if (!isValidGithubRepo(source)) {
    throw new Error(`Unsupported repository source: ${source}`)
  }
  const out = await runGit(['ls-remote', githubUrl(source), 'HEAD'], undefined, 15_000)
  const firstLine = out.split('\n')[0] ?? ''
  const sha = firstLine.split(/\s+/)[0]
  if (!sha || !/^[0-9a-f]{40}$/i.test(sha)) {
    throw new Error(`Could not resolve HEAD commit for ${source}`)
  }
  return sha
}

export async function computeDirHash(dir: string): Promise<string> {
  const files: string[] = []
  async function walk(current: string): Promise<void> {
    const entries = await readdir(current, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === '.DS_Store') continue
      const full = join(current, entry.name)
      if (entry.isDirectory()) {
        await walk(full)
      } else if (entry.isFile()) {
        files.push(full)
      }
    }
  }
  await walk(dir)
  files.sort((a, b) => a.localeCompare(b))
  const hash = createHash('sha256')
  for (const file of files) {
    const rel = relative(dir, file).replace(/\\/g, '/')
    const content = await readFile(file)
    hash.update(rel)
    hash.update('\0')
    hash.update(content)
    hash.update('\0')
  }
  return hash.digest('hex')
}

function parseFrontmatterName(markdown: string): string | undefined {
  const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return undefined
  const nameLine = match[1].match(/^name:\s*['"]?([^\r\n'"]+)['"]?\s*$/m)
  return nameLine?.[1]?.trim()
}

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path)
    return true
  } catch {
    return false
  }
}

async function findSkillDirectory(repoDir: string, skillId: string): Promise<string> {
  const candidates = [
    join(repoDir, 'skills', skillId),
    join(repoDir, skillId),
    join(repoDir, '.agents', 'skills', skillId),
  ]
  for (const dir of candidates) {
    if (await exists(join(dir, 'SKILL.md'))) {
      return dir
    }
  }

  // Recursive search for SKILL.md matching folder name or frontmatter name
  const matches: Array<{ dir: string; exactFolder: boolean; exactName: boolean }> = []
  async function walk(current: string, depth: number): Promise<void> {
    if (depth > 5) return
    const entries = await readdir(current, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue
      const full = join(current, entry.name)
      if (entry.isFile() && entry.name === 'SKILL.md') {
        const folderMatch = basename(current) === skillId
        let fmMatch = false
        try {
          const md = await readFile(full, 'utf8')
          fmMatch = parseFrontmatterName(md) === skillId
        } catch {
          // ignore
        }
        if (folderMatch || fmMatch || current === repoDir) {
          matches.push({ dir: current, exactFolder: folderMatch, exactName: fmMatch })
        }
      } else if (entry.isDirectory()) {
        await walk(full, depth + 1)
      }
    }
  }
  await walk(repoDir, 0)

  matches.sort((a, b) => {
    const scoreA = (a.exactFolder ? 2 : 0) + (a.exactName ? 1 : 0)
    const scoreB = (b.exactFolder ? 2 : 0) + (b.exactName ? 1 : 0)
    return scoreB - scoreA
  })

  if (matches.length > 0 && (matches[0].exactFolder || matches[0].exactName || matches.length === 1)) {
    return matches[0].dir
  }

  throw new Error(`Could not locate SKILL.md for "${skillId}" in repository`)
}

export interface InstallSkillResult {
  localName: string
  repoSubpath: string
  commitSha: string
  localHash: string
  installedPath: string
}

export async function cloneAndInstallSkill(
  source: string,
  skillId: string,
  skillsRoot: string,
  preferredLocalName?: string,
): Promise<InstallSkillResult> {
  if (!isValidGithubRepo(source)) {
    throw new Error(`Only GitHub repositories (owner/repo) are supported for direct install. Got: ${source}`)
  }

  const tempRoot = await mkdtemp(join(tmpdir(), 'dsh-skill-radar-'))
  const repoDir = join(tempRoot, 'repo')

  try {
    await runGit(['clone', '--depth', '1', githubUrl(source), repoDir], undefined, 60_000)
    const commitSha = await runGit(['rev-parse', 'HEAD'], repoDir, 10_000)
    const skillDir = await findSkillDirectory(repoDir, skillId)
    const relSubpath = relative(repoDir, skillDir).replace(/\\/g, '/') || '.'
    const localHash = await computeDirHash(skillDir)

    const safeName = (preferredLocalName || skillId).replace(/[^a-zA-Z0-9._-]/g, '-')
    await mkdir(skillsRoot, { recursive: true })
    const destDir = join(skillsRoot, safeName)
    const stageDir = join(skillsRoot, `.${safeName}.tmp-${Date.now()}`)

    await cp(skillDir, stageDir, { recursive: true })
    await rm(destDir, { recursive: true, force: true })
    await cp(stageDir, destDir, { recursive: true })
    await rm(stageDir, { recursive: true, force: true })

    return {
      localName: safeName,
      repoSubpath: relSubpath,
      commitSha,
      localHash,
      installedPath: destDir,
    }
  } finally {
    await rm(tempRoot, { recursive: true, force: true })
  }
}

export async function checkRemoteSkillHash(
  source: string,
  repoSubpath: string,
): Promise<{ commitSha: string; remoteHash: string }> {
  if (!isValidGithubRepo(source)) {
    throw new Error(`Unsupported source: ${source}`)
  }
  const tempRoot = await mkdtemp(join(tmpdir(), 'dsh-skill-radar-chk-'))
  const repoDir = join(tempRoot, 'repo')

  try {
    await runGit(
      ['clone', '--depth', '1', '--filter=blob:none', '--sparse', githubUrl(source), repoDir],
      undefined,
      45_000,
    )
    if (repoSubpath && repoSubpath !== '.') {
      await runGit(['sparse-checkout', 'set', repoSubpath], repoDir, 30_000)
    }
    const commitSha = await runGit(['rev-parse', 'HEAD'], repoDir, 10_000)
    const targetDir = repoSubpath && repoSubpath !== '.' ? join(repoDir, repoSubpath) : repoDir
    const remoteHash = await computeDirHash(targetDir)
    return { commitSha, remoteHash }
  } finally {
    await rm(tempRoot, { recursive: true, force: true })
  }
}
