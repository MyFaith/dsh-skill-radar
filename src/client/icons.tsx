import React from 'react'

export function IconSkillRadar16({ size = 16, hasUpdates = false }: { size?: number; hasUpdates?: boolean }) {
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="8" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.65" />
        <circle cx="8" cy="8" r="1.2" fill="currentColor" />
        <path d="M8 8L12.4 3.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      {hasUpdates && (
        <span
          title="发现 Skill 更新"
          style={{
            position: 'absolute',
            top: -1,
            right: -1,
            width: 7,
            height: 7,
            borderRadius: '999px',
            backgroundColor: '#f59e0b',
            border: '1.5px solid var(--dsh-bg, #18181b)',
          }}
        />
      )}
    </span>
  )
}
