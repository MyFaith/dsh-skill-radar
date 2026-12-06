import { describe, expect, it } from 'vitest'
import { isValidGithubRepo } from './git.ts'

describe('git helpers', () => {
  it('validates owner/repo format', () => {
    expect(isValidGithubRepo('vercel-labs/agent-skills')).toBe(true)
    expect(isValidGithubRepo('open.feishu.cn')).toBe(false)
    expect(isValidGithubRepo('a/b/c')).toBe(false)
  })
})
