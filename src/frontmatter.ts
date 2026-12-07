export interface SkillFrontmatter {
  name?: string
  description: string
}

function unquote(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim()
  }
  return trimmed
}

export function parseSkillFrontmatter(markdown: string): SkillFrontmatter {
  const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)
  if (!match) {
    return { description: '' }
  }

  const lines = match[1].split(/\r?\n/)
  let name: string | undefined
  let description = ''

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const nameMatch = line.match(/^name:\s*(.+)$/)
    if (nameMatch) {
      const parsed = unquote(nameMatch[1])
      if (parsed) name = parsed
      continue
    }

    const descMatch = line.match(/^description:\s*(.*)$/)
    if (descMatch) {
      const rest = descMatch[1].trim()
      if (/^[>|][+-]?$/.test(rest)) {
        const blockLines: string[] = []
        for (let j = i + 1; j < lines.length; j++) {
          const next = lines[j]
          if (/^[a-zA-Z0-9_-]+:/.test(next)) break
          if (next.trim() === '') {
            if (blockLines.length > 0) blockLines.push('')
            i = j
            continue
          }
          if (/^\s+/.test(next)) {
            blockLines.push(next.trim())
            i = j
          } else {
            break
          }
        }
        description = blockLines.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
      } else {
        const inlineLines: string[] = rest ? [unquote(rest)] : []
        for (let j = i + 1; j < lines.length; j++) {
          const next = lines[j]
          if (/^[a-zA-Z0-9_-]+:/.test(next)) break
          if (/^\s+\S/.test(next)) {
            inlineLines.push(next.trim())
            i = j
          } else {
            break
          }
        }
        description = inlineLines.join(' ').replace(/\s+/g, ' ').trim()
      }
    }
  }

  return { name, description }
}
