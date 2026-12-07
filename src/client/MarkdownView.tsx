import React from 'react'

export interface MarkdownViewProps {
  content: string
  onOpenRelativeLink?: (relPath: string) => void
  resolveRelativeHref?: (relPath: string) => string | undefined
}

function renderInline(
  text: string,
  onOpenRelativeLink?: (relPath: string) => void,
  resolveRelativeHref?: (relPath: string) => string | undefined,
): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[([^\]]+)\]\(([^)]+)\))/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('`')) {
      nodes.push(
        <code
          key={key++}
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '0.9em',
            padding: '1px 5px',
            borderRadius: 4,
            backgroundColor: 'var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,0.14))',
          }}
        >
          {token.slice(1, -1)}
        </code>,
      )
    } else if (token.startsWith('**')) {
      nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('*')) {
      nodes.push(<em key={key++}>{token.slice(1, -1)}</em>)
    } else if (match[2] && match[3]) {
      const href = match[3].trim()
      if (/^https?:\/\//i.test(href)) {
        nodes.push(
          <a
            key={key++}
            href={href}
            target='_blank'
            rel='noopener noreferrer'
            style={{
              color: 'var(--dsw-alias-label-primary, inherit)',
              textDecoration: 'underline',
              textUnderlineOffset: 2,
            }}
          >
            {match[2]}
          </a>,
        )
      } else if (onOpenRelativeLink) {
        nodes.push(
          <button
            key={key++}
            type='button'
            title={`打开 ${href}`}
            onClick={() => onOpenRelativeLink(href)}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              margin: 0,
              font: 'inherit',
              color: 'var(--dsw-alias-label-primary, inherit)',
              textDecoration: 'underline',
              textUnderlineOffset: 2,
              cursor: 'pointer',
            }}
          >
            {match[2]}
          </button>,
        )
      } else {
        const externalHref = resolveRelativeHref?.(href)
        if (externalHref) {
          nodes.push(
            <a
              key={key++}
              href={externalHref}
              target='_blank'
              rel='noopener noreferrer'
              title={externalHref}
              style={{
                color: 'var(--dsw-alias-label-primary, inherit)',
                textDecoration: 'underline',
                textUnderlineOffset: 2,
              }}
            >
              {match[2]}
            </a>,
          )
        } else {
          nodes.push(
            <span
              key={key++}
              title={href}
              style={{
                textDecoration: 'underline',
                textDecorationStyle: 'dotted',
                textUnderlineOffset: 2,
                color: 'var(--dsw-alias-label-primary, inherit)',
              }}
            >
              {match[2]}
            </span>,
          )
        }
      }
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}

function splitFrontmatter(markdown: string): { frontmatter?: string; body: string } {
  const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/)
  if (!match) return { body: markdown }
  return {
    frontmatter: match[1].trim(),
    body: markdown.slice(match[0].length),
  }
}

export function MarkdownView({ content, onOpenRelativeLink, resolveRelativeHref }: MarkdownViewProps) {
  const { frontmatter, body } = splitFrontmatter(content)
  const lines = body.split(/\r?\n/)
  const blocks: React.ReactNode[] = []
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i++
      continue
    }

    // HTML comments (e.g. <!-- standalone:start -->)
    if (trimmed.startsWith('<!--')) {
      if (trimmed.includes('-->')) {
        i++
        continue
      }
      i++
      while (i < lines.length && !lines[i].includes('-->')) {
        i++
      }
      i++
      continue
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++ // skip closing ```
      blocks.push(
        <div key={key++} style={{ margin: '8px 0' }}>
          {lang && (
            <div
              style={{
                fontSize: 10.5,
                color: 'var(--dsw-alias-label-secondary, #6b7280)',
                padding: '3px 10px',
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
                borderBottom: 'none',
                backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.06))',
              }}
            >
              {lang}
            </div>
          )}
          <pre
            style={{
              margin: 0,
              padding: '10px 12px',
              overflowX: 'auto',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontSize: 12,
              lineHeight: 1.55,
              borderRadius: lang ? '0 0 8px 8px' : 8,
              border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
              backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.05))',
            }}
          >
            {codeLines.join('\n')}
          </pre>
        </div>,
      )
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr
          key={key++}
          style={{
            border: 'none',
            borderTop: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.22))',
            margin: '12px 0',
          }}
        />,
      )
      i++
      continue
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const sizes = [18, 15.5, 14, 13]
      blocks.push(
        <div
          key={key++}
          style={{
            fontSize: sizes[level - 1] ?? 13,
            fontWeight: 600,
            margin: level === 1 ? '4px 0 8px' : '12px 0 6px',
            paddingBottom: level <= 2 ? 4 : 0,
            borderBottom: level <= 2 ? '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.16))' : 'none',
          }}
        >
          {renderInline(headingMatch[2], onOpenRelativeLink, resolveRelativeHref)}
        </div>,
      )
      i++
      continue
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i++
      }
      blocks.push(
        <blockquote
          key={key++}
          style={{
            margin: '8px 0',
            padding: '6px 12px',
            borderLeft: '3px solid var(--dsw-alias-label-primary, #18181b)',
            backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.05))',
            color: 'var(--dsw-alias-label-secondary, #6b7280)',
            borderRadius: '0 6px 6px 0',
          }}
        >
          {renderInline(quoteLines.join(' '), onOpenRelativeLink, resolveRelativeHref)}
        </blockquote>,
      )
      continue
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''))
        i++
      }
      blocks.push(
        <ul key={key++} style={{ margin: '6px 0', paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {items.map((it, idx) => (
            <li key={idx} style={{ lineHeight: 1.55 }}>
              {renderInline(it, onOpenRelativeLink, resolveRelativeHref)}
            </li>
          ))}
        </ul>,
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i++
      }
      blocks.push(
        <ol key={key++} style={{ margin: '6px 0', paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {items.map((it, idx) => (
            <li key={idx} style={{ lineHeight: 1.55 }}>
              {renderInline(it, onOpenRelativeLink, resolveRelativeHref)}
            </li>
          ))}
        </ol>,
      )
      continue
    }

    // Table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim())
      const headers = parseRow(line)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]))
        i++
      }
      blocks.push(
        <div key={key++} style={{ overflowX: 'auto', margin: '8px 0' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 12,
              border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.22))',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.06))' }}>
                {headers.map((h, idx) => (
                  <th
                    key={idx}
                    style={{
                      textAlign: 'left',
                      padding: '6px 10px',
                      border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
                      fontWeight: 600,
                    }}
                  >
                    {renderInline(h, onOpenRelativeLink, resolveRelativeHref)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {headers.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      style={{
                        padding: '6px 10px',
                        border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
                      }}
                    >
                      {renderInline(r[cIdx] ?? '', onOpenRelativeLink, resolveRelativeHref)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }

    // Paragraph
    const paraLines: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^#{1,4}\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim())
      i++
    }
    blocks.push(
      <p key={key++} style={{ margin: '6px 0', lineHeight: 1.65 }}>
        {renderInline(paraLines.join(' '), onOpenRelativeLink, resolveRelativeHref)}
      </p>,
    )
  }

  return (
    <div style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--dsw-alias-label-primary, inherit)' }}>
      {frontmatter && (
        <pre
          style={{
            margin: '0 0 12px',
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 11.5,
            lineHeight: 1.5,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            color: 'var(--dsw-alias-label-secondary, #6b7280)',
            backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.06))',
            border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.18))',
          }}
        >
          {frontmatter}
        </pre>
      )}
      {blocks}
    </div>
  )
}
