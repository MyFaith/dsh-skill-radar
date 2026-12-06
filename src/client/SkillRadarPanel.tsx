import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { LocalSkillItem, RadarStatus, RemoteSkillItem } from '../protocol.ts'
import type { SkillRadarApi } from './api.ts'

export interface SkillRadarPanelProps {
  api: SkillRadarApi
  title?: string
  mode?: 'settings' | 'sidebar'
  showBanner?: boolean
  onStatusChange?: (status: RadarStatus) => void
}

type TabId = 'local' | 'discover'
type LocalFilter = 'all' | 'enabled' | 'updates'
type RemoteSort = 'default' | 'installs-desc' | 'installs-asc' | 'name-asc'

function Spinner({ size = 14 }: { size?: number }) {
  const sw = size >= 20 ? 1.3 : 1.5
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 16 16'
      fill='none'
      aria-hidden='true'
      style={{ flexShrink: 0 }}
    >
      <circle cx='8' cy='8' r='6' stroke='currentColor' strokeOpacity='0.2' strokeWidth={sw} />
      <path d='M14 8a6 6 0 0 0-6-6' stroke='currentColor' strokeWidth={sw} strokeLinecap='round'>
        <animateTransform
          attributeName='transform'
          type='rotate'
          from='0 8 8'
          to='360 8 8'
          dur='0.75s'
          repeatCount='indefinite'
        />
      </path>
    </svg>
  )
}

function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
}: {
  options: ReadonlyArray<{ id: T; label: string; count?: number }>
  value: T
  onChange: (next: T) => void
  size?: 'sm' | 'md'
}) {
  const groupRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  })

  const measure = useCallback(() => {
    const el = itemRefs.current[value]
    if (!el) return
    setIndicator({
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
    })
  }, [value])

  useLayoutEffect(() => {
    measure()
  }, [measure, options])

  useEffect(() => {
    const group = groupRef.current
    if (!group || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => measure())
    ro.observe(group)
    return () => ro.disconnect()
  }, [measure])

  return (
    <div ref={groupRef} style={{ ...s.segmentedGroup, position: 'relative' }} role='tablist'>
      {indicator.ready && (
        <div
          aria-hidden='true'
          style={{
            position: 'absolute',
            top: 2,
            bottom: 2,
            left: 0,
            width: indicator.width,
            transform: `translateX(${indicator.left}px)`,
            borderRadius: 6,
            backgroundColor: 'var(--dsw-alias-label-primary, #18181b)',
            transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), width 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      )}
      {options.map((opt) => {
        const active = value === opt.id
        return (
          <button
            key={opt.id}
            ref={(el) => {
              itemRefs.current[opt.id] = el
            }}
            type='button'
            role='tab'
            aria-selected={active}
            className='dsh-radar-seg-item'
            style={{
              ...s.segmentedItem(active),
              padding: size === 'md' ? '6px 14px' : '5px 12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              position: 'relative',
              zIndex: 1,
              backgroundColor: 'transparent',
            }}
            onClick={() => onChange(opt.id)}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span style={s.tabCount(active)}>{opt.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

function formatInstalls(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`
  return String(count)
}

function formatRelativeTime(ts?: number): string {
  if (!ts) return '尚未检测'
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 60) return '刚刚'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} 分钟前`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour} 小时前`
  return `${Math.floor(diffHour / 24)} 天前`
}

const s = {
  scrollShell: {
    width: '100%',
    height: '100%',
    minHeight: 0,
    overflow: 'hidden' as const,
    display: 'flex',
    flexDirection: 'column' as const,
    boxSizing: 'border-box' as const,
  },
  root: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 10,
    padding: '12px 14px 0',
    color: 'var(--dsw-alias-label-primary, inherit)',
    fontFamily: 'var(--dsw-font-family, inherit)',
    fontSize: 13,
    maxWidth: 960,
    margin: '0 auto',
    width: '100%',
    height: '100%',
    minHeight: 0,
    boxSizing: 'border-box' as const,
  },
  listScrollArea: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto' as const,
    paddingBottom: 14,
    paddingRight: 2,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap' as const,
  },
  titleWrap: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 2,
  },
  title: {
    fontSize: 17,
    fontWeight: 600,
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  subtitle: {
    fontSize: 12,
    color: 'var(--dsw-alias-label-secondary, #6b7280)',
    margin: 0,
  },
  banner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: '8px 12px',
    borderRadius: 10,
    backgroundColor: 'color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 14%, transparent)',
    border: '1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 40%, transparent)',
    color: 'var(--dsw-alias-state-warn-primary, #d97706)',
    flexWrap: 'wrap' as const,
  },
  tabs: {
    display: 'flex',
    alignItems: 'center',
    gap: 20,
    borderBottom: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
    flexShrink: 0,
  },
  tabBtn: (active: boolean) => ({
    padding: '8px 2px 10px',
    borderRadius: 0,
    border: 'none',
    borderBottom: active
      ? '2px solid var(--dsw-alias-label-primary, #18181b)'
      : '2px solid transparent',
    marginBottom: -1,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: active ? 600 : 500,
    backgroundColor: 'transparent',
    color: active ? 'var(--dsw-alias-label-primary, inherit)' : 'var(--dsw-alias-label-secondary, #6b7280)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    transition: 'color 0.15s ease, border-color 0.15s ease',
  }),
  tabCount: (active: boolean) => ({
    fontSize: 11,
    fontWeight: 500,
    fontVariantNumeric: 'tabular-nums' as const,
    lineHeight: '16px',
    padding: '0 6px',
    borderRadius: 999,
    backgroundColor: active
      ? 'color-mix(in srgb, var(--dsw-alias-label-primary-foreground, #ffffff) 20%, transparent)'
      : 'var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14))',
    color: active ? 'var(--dsw-alias-label-primary-foreground, #ffffff)' : 'var(--dsw-alias-label-secondary, #6b7280)',
    border: 'none',
    whiteSpace: 'nowrap' as const,
    transition: 'all 0.15s ease',
  }),
  segmentedGroup: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    padding: 2,
    borderRadius: 8,
    backgroundColor: 'color-mix(in srgb, var(--dsw-alias-label-primary, #18181b) 6%, transparent)',
    border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.2))',
    flexShrink: 0,
  },
  segmentedItem: (active: boolean) => ({
    padding: '5px 12px',
    borderRadius: 6,
    border: 'none',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: active ? 600 : 500,
    backgroundColor: active ? 'var(--dsw-alias-label-primary, #18181b)' : 'transparent',
    color: active ? 'var(--dsw-alias-label-primary-foreground, #ffffff)' : 'var(--dsw-alias-label-secondary, #6b7280)',
    whiteSpace: 'nowrap' as const,
    transition: 'all 0.15s ease',
  }),
  badge: (tone: 'amber' | 'blue' | 'green' | 'muted') => {
    const colorMap = {
      amber: 'var(--dsw-alias-state-warn-primary, #d97706)',
      blue: 'var(--dsw-alias-label-primary, #18181b)',
      green: 'var(--dsw-alias-state-success-primary, #16a34a)',
      muted: 'var(--dsw-alias-label-secondary, #6b7280)',
    }
    const c = colorMap[tone]
    return {
      fontSize: 11,
      fontWeight: 600,
      padding: '2px 7px',
      borderRadius: 999,
      backgroundColor: `color-mix(in srgb, ${c} 13%, transparent)`,
      color: c,
      border: `1px solid color-mix(in srgb, ${c} 32%, transparent)`,
      whiteSpace: 'nowrap' as const,
    }
  },
  btn: (variant: 'primary' | 'secondary' | 'warning' | 'danger' = 'secondary', disabled = false) => {
    const palette = {
      primary: {
        bg: 'var(--dsw-alias-label-primary, #18181b)',
        fg: 'var(--dsw-alias-label-primary-foreground, #ffffff)',
        bd: 'transparent',
      },
      secondary: {
        bg: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.08))',
        fg: 'var(--dsw-alias-label-primary, inherit)',
        bd: 'var(--dsw-alias-border-l2, rgba(128,128,128,0.24))',
      },
      warning: {
        bg: 'var(--dsw-alias-state-warn-primary, #d97706)',
        fg: '#ffffff',
        bd: 'transparent',
      },
      danger: {
        bg: 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 12%, transparent)',
        fg: 'var(--dsw-alias-state-error-primary, #dc2626)',
        bd: 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 35%, transparent)',
      },
    }[variant]
    return {
      padding: '6px 12px',
      borderRadius: 7,
      border: `1px solid ${palette.bd}`,
      backgroundColor: palette.bg,
      color: palette.fg,
      fontSize: 12.5,
      fontWeight: 500,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.55 : 1,
      whiteSpace: 'nowrap' as const,
      transition: 'all 0.15s ease',
    }
  },
  input: {
    flex: 1,
    minWidth: 180,
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.28))',
    backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.05))',
    color: 'var(--dsw-alias-label-primary, inherit)',
    fontSize: 13,
    outline: 'none',
  },
  card: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
    backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.04))',
  },
}

const QUICK_STATE = {
  tab: 'local' as TabId,
  localQuery: '',
  localFilter: 'all' as LocalFilter,
  remoteQuery: '',
  remoteSort: 'default' as RemoteSort,
  remoteSkills: [] as RemoteSkillItem[],
  hasSearched: false,
  localSkills: [] as LocalSkillItem[],
  status: null as RadarStatus | null,
  loadedOnce: false,
}

export function SkillRadarPanel({ api, title = '技能雷达', showBanner = true, onStatusChange }: SkillRadarPanelProps) {
  const [tab, setTabState] = useState<TabId>(QUICK_STATE.tab)
  const [status, setStatusState] = useState<RadarStatus | null>(QUICK_STATE.status)
  const [localSkills, setLocalSkillsState] = useState<LocalSkillItem[]>(QUICK_STATE.localSkills)
  const [localQuery, setLocalQueryState] = useState(QUICK_STATE.localQuery)
  const [localFilter, setLocalFilterState] = useState<LocalFilter>(QUICK_STATE.localFilter)
  const [loadingLocal, setLoadingLocal] = useState(!QUICK_STATE.loadedOnce)

  const [remoteQuery, setRemoteQueryState] = useState(QUICK_STATE.remoteQuery)
  const [remoteSort, setRemoteSortState] = useState<RemoteSort>(QUICK_STATE.remoteSort)
  const [remoteSkills, setRemoteSkillsState] = useState<RemoteSkillItem[]>(QUICK_STATE.remoteSkills)
  const [hasSearched, setHasSearchedState] = useState(QUICK_STATE.hasSearched)
  const [searchingRemote, setSearchingRemote] = useState(false)

  const setTab = useCallback((next: TabId) => {
    QUICK_STATE.tab = next
    setTabState(next)
  }, [])
  const setStatus = useCallback((next: RadarStatus | null) => {
    QUICK_STATE.status = next
    setStatusState(next)
  }, [])
  const setLocalSkills = useCallback((next: LocalSkillItem[]) => {
    QUICK_STATE.localSkills = next
    QUICK_STATE.loadedOnce = true
    setLocalSkillsState(next)
  }, [])
  const setLocalQuery = useCallback((next: string) => {
    QUICK_STATE.localQuery = next
    setLocalQueryState(next)
  }, [])
  const setLocalFilter = useCallback((next: LocalFilter) => {
    QUICK_STATE.localFilter = next
    setLocalFilterState(next)
  }, [])
  const setRemoteQuery = useCallback((next: string) => {
    QUICK_STATE.remoteQuery = next
    setRemoteQueryState(next)
  }, [])
  const setRemoteSort = useCallback((next: RemoteSort) => {
    QUICK_STATE.remoteSort = next
    setRemoteSortState(next)
  }, [])
  const setRemoteSkills = useCallback((next: RemoteSkillItem[]) => {
    QUICK_STATE.remoteSkills = next
    setRemoteSkillsState(next)
  }, [])
  const setHasSearched = useCallback((next: boolean) => {
    QUICK_STATE.hasSearched = next
    setHasSearchedState(next)
  }, [])

  const [checkingUpdates, setCheckingUpdates] = useState(false)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [installProgress, setInstallProgress] = useState<{ id: string; percent: number; stage: string } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ type: 'info' | 'error'; text: string } | null>(null)

  const refreshLocal = useCallback(async () => {
    if (!QUICK_STATE.loadedOnce) setLoadingLocal(true)
    try {
      const [st, list] = await Promise.all([api.getStatus(), api.getLocalSkills()])
      setStatus(st)
      setLocalSkills(list.skills)
      onStatusChange?.(st)
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setLoadingLocal(false)
    }
  }, [api, onStatusChange, setLocalSkills, setStatus])

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim()
    if (trimmed.length < 2) {
      setNotice({ type: 'error', text: '请输入至少 2 个字符进行搜索' })
      return
    }
    setSearchingRemote(true)
    setHasSearched(true)
    setNotice(null)
    try {
      const res = await api.searchSkillsSh(trimmed, 24)
      setRemoteSkills(res.skills)
    } catch (err) {
      setNotice({ type: 'error', text: `搜索失败: ${err instanceof Error ? err.message : String(err)}` })
    } finally {
      setSearchingRemote(false)
    }
  }, [api])

  useEffect(() => {
    void refreshLocal()
  }, [refreshLocal])

  const handleResetRemoteSearch = useCallback(() => {
    setRemoteQuery('')
    setRemoteSkills([])
    setHasSearched(false)
    setRemoteSort('default')
    setNotice(null)
  }, [setHasSearched, setRemoteQuery, setRemoteSkills, setRemoteSort])

  const handleCheckUpdates = async () => {
    setCheckingUpdates(true)
    setNotice(null)
    try {
      const res = await api.checkUpdates()
      await refreshLocal()
      if (res.updatesAvailable > 0) {
        setNotice({ type: 'info', text: `检测完成：发现 ${res.updatesAvailable} 个 Skill 有新版本可用` })
      } else {
        setNotice({ type: 'info', text: `检测完成：已检查 ${res.checked} 个已跟踪 Skill，均为最新版本` })
      }
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setCheckingUpdates(false)
    }
  }

  const handleUpdateAll = async () => {
    setBusyKey('__all__')
    setNotice(null)
    try {
      const res = await api.updateAll()
      await refreshLocal()
      setNotice({
        type: res.errors.length > 0 ? 'error' : 'info',
        text: `已更新 ${res.updated.length} 个 Skill${res.errors.length > 0 ? `，${res.errors.length} 个失败` : ''}`,
      })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusyKey(null)
    }
  }

  const handleUpdateOne = async (localName: string) => {
    setBusyKey(`update:${localName}`)
    setNotice(null)
    try {
      await api.updateSkill(localName)
      await refreshLocal()
      if (tab === 'discover') {
        await runSearch(remoteQuery)
      }
      setNotice({ type: 'info', text: `已更新 ${localName} 到最新版本` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusyKey(null)
    }
  }

  const handleInstall = async (item: RemoteSkillItem) => {
    setBusyKey(`install:${item.id}`)
    setNotice(null)
    setInstallProgress({ id: item.id, percent: 15, stage: '正在连接远程仓库…' })

    const timer = setInterval(() => {
      setInstallProgress((prev) => {
        if (!prev || prev.id !== item.id) return prev
        if (prev.percent < 45) {
          return { ...prev, percent: prev.percent + 10, stage: '正在克隆技能仓库…' }
        }
        if (prev.percent < 78) {
          return { ...prev, percent: prev.percent + 7, stage: '正在提取 SKILL.md 与资源…' }
        }
        if (prev.percent < 92) {
          return { ...prev, percent: prev.percent + 3, stage: '正在写入 ~/.dsh/skills…' }
        }
        return prev
      })
    }, 450)

    try {
      await api.installSkill(item.source, item.skillId, item.installs)
      clearInterval(timer)
      setInstallProgress({ id: item.id, percent: 100, stage: '安装完成' })
      await refreshLocal()
      await runSearch(remoteQuery)
      setNotice({ type: 'info', text: `已安装 ${item.skillId} 到 ~/.dsh/skills` })
    } catch (err) {
      clearInterval(timer)
      setNotice({ type: 'error', text: `安装失败: ${err instanceof Error ? err.message : String(err)}` })
    } finally {
      clearInterval(timer)
      setInstallProgress(null)
      setBusyKey(null)
    }
  }

  const handleToggle = async (item: LocalSkillItem) => {
    setBusyKey(`toggle:${item.name}`)
    setNotice(null)
    try {
      await api.toggleSkill(item.name, !item.enabled)
      await refreshLocal()
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusyKey(null)
    }
  }

  const handleDelete = async (name: string) => {
    if (confirmDelete !== name) {
      setConfirmDelete(name)
      return
    }
    setConfirmDelete(null)
    setBusyKey(`delete:${name}`)
    setNotice(null)
    try {
      await api.deleteSkill(name)
      await refreshLocal()
      setNotice({ type: 'info', text: `已将 ${name} 移至 ~/.dsh/skills/.trash` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusyKey(null)
    }
  }

  const filteredLocal = useMemo(() => {
    const q = localQuery.trim().toLowerCase()
    return localSkills.filter((item) => {
      if (localFilter === 'enabled' && !item.enabled) return false
      if (localFilter === 'updates' && !item.updateAvailable) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.tracked?.source.toLowerCase().includes(q) ?? false)
      )
    })
  }, [localSkills, localQuery, localFilter])

  const sortedRemote = useMemo(() => {
    if (remoteSort === 'default') return remoteSkills
    const copy = [...remoteSkills]
    switch (remoteSort) {
      case 'installs-desc':
        return copy.sort((a, b) => b.installs - a.installs)
      case 'installs-asc':
        return copy.sort((a, b) => a.installs - b.installs)
      case 'name-asc':
        return copy.sort((a, b) => a.name.localeCompare(b.name))
    }
  }, [remoteSkills, remoteSort])

  const { customSkills, builtinSkills } = useMemo(() => {
    const custom: LocalSkillItem[] = []
    const builtin: LocalSkillItem[] = []
    for (const item of filteredLocal) {
      if (item.origin === 'builtin') {
        builtin.push(item)
      } else {
        custom.push(item)
      }
    }
    return { customSkills: custom, builtinSkills: builtin }
  }, [filteredLocal])

  const renderSkillCard = (item: LocalSkillItem) => (
    <div key={item.name} style={s.card}>
      {!item.readonly && (
        <button
          type='button'
          role='checkbox'
          aria-checked={item.enabled}
          title={item.enabled ? '已启用（点击停用）' : '已停用（点击启用）'}
          disabled={busyKey === `toggle:${item.name}`}
          onClick={() => void handleToggle(item)}
          style={{
            width: 18,
            height: 18,
            padding: 0,
            borderRadius: 5,
            border: item.enabled
              ? '1.5px solid var(--dsw-alias-label-primary, #18181b)'
              : '1.5px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.4))',
            backgroundColor: item.enabled
              ? 'var(--dsw-alias-label-primary, #18181b)'
              : 'transparent',
            color: item.enabled
              ? 'var(--dsw-alias-label-primary-foreground, #ffffff)'
              : 'transparent',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: busyKey === `toggle:${item.name}` ? 'not-allowed' : 'pointer',
            opacity: busyKey === `toggle:${item.name}` ? 0.55 : 1,
            flexShrink: 0,
            transition: 'all 0.15s ease',
          }}
        >
          {item.enabled && (
            <svg width='11' height='11' viewBox='0 0 12 12' fill='none' aria-hidden='true'>
              <path
                d='M2.5 6.2L4.8 8.5L9.5 3.5'
                stroke='currentColor'
                strokeWidth='1.7'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </svg>
          )}
        </button>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</span>
          <span style={s.badge(item.enabled ? 'green' : 'muted')}>{item.enabled ? '已启用' : '已停用'}</span>
          {item.updateAvailable && <span style={s.badge('amber')}>有更新</span>}
        </div>
        {item.description && (
          <div style={{ fontSize: 12, color: 'var(--dsw-alias-label-secondary, #6b7280)', lineHeight: 1.45 }}>
            {item.description}
          </div>
        )}
        <div style={{ fontSize: 11, color: 'var(--dsw-alias-label-secondary, #71717a)' }}>
          {item.path}
          {item.tracked?.commitSha ? ` · 版本 ${item.tracked.commitSha.slice(0, 7)}` : ''}
        </div>
      </div>
      {(item.updateAvailable || !item.readonly) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, flexWrap: 'wrap' }}>
          {item.updateAvailable && (
            <button
              type='button'
              data-variant={'warning'}
              style={s.btn('warning', busyKey === `update:${item.name}`)}
              disabled={busyKey === `update:${item.name}`}
              onClick={() => void handleUpdateOne(item.name)}
            >
              {busyKey === `update:${item.name}` ? '更新中…' : '更新'}
            </button>
          )}
          {!item.readonly && (
            <button
              type='button'
              data-variant={'danger'}
              style={s.btn('danger', busyKey === `delete:${item.name}`)}
              disabled={busyKey === `delete:${item.name}`}
              onClick={() => void handleDelete(item.name)}
            >
              {confirmDelete === item.name ? '确认删除?' : '删除'}
            </button>
          )}
        </div>
      )}
    </div>
  )

  const updatesCount = status?.updatesAvailableCount ?? 0

  return (
    <div style={s.scrollShell}>
      <style>{`
        @keyframes dshRadarFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .dsh-radar-root button[data-variant="primary"]:not(:disabled):hover {
          background-color: color-mix(in srgb, var(--dsw-alias-label-primary, #18181b) 84%, #808080) !important;
        }
        .dsh-radar-root button[data-variant="secondary"]:not(:disabled):hover {
          background-color: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.16)) !important;
        }
        .dsh-radar-root button[data-variant="warning"]:not(:disabled):hover {
          background-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 85%, #ffffff) !important;
        }
        .dsh-radar-root button[data-variant="danger"]:not(:disabled):hover {
          background-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 20%, transparent) !important;
        }
        .dsh-radar-root .dsh-radar-seg-item[aria-selected="false"]:hover {
          background-color: color-mix(in srgb, var(--dsw-alias-label-primary, #18181b) 7%, transparent) !important;
        }
        .dsh-radar-root .dsh-radar-icon-link:hover {
          background-color: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.16)) !important;
        }
        .dsh-radar-root button:not(:disabled):active {
          transform: scale(0.98);
        }
      `}</style>
      <div className='dsh-radar-root' style={s.root}>
      <div style={s.header}>
        <div style={s.titleWrap}>
          <h2 style={s.title}>
            {title}
            {updatesCount > 0 && <span style={s.badge('amber')}>{updatesCount} 个待更新</span>}
          </h2>
          <p style={s.subtitle}>
            管理本地 Skills（{status?.skillsDir ?? '~/.dsh/skills'}）· 上次检测: {formatRelativeTime(status?.lastGlobalCheckAt)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            type='button'
            data-variant={'secondary'} style={s.btn('secondary', checkingUpdates)}
            disabled={checkingUpdates}
            onClick={() => void handleCheckUpdates()}
          >
            {checkingUpdates ? '检测中…' : '检测更新'}
          </button>
          <button
            type='button'
            data-variant={'secondary'} style={s.btn('secondary', loadingLocal)}
            disabled={loadingLocal}
            onClick={() => void refreshLocal()}
          >
            刷新
          </button>
          <a
            href='https://github.com/MyFaith/dsh-skill-radar'
            target='_blank'
            rel='noopener noreferrer'
            title='访问 GitHub 仓库'
            aria-label='访问 GitHub 仓库'
            className='dsh-radar-icon-link'
            style={{
              ...s.btn('secondary', false),
              padding: '6px 9px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none',
            }}
          >
            <svg width='15' height='15' viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
              <path d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z' />
            </svg>
          </a>
        </div>
      </div>

      {showBanner && updatesCount > 0 && (
        <div style={s.banner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
            <span>🔔 检测到 {updatesCount} 个已安装的 Skill 有新版本可用，建议及时更新。</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type='button'
              data-variant={'warning'} style={s.btn('warning', busyKey === '__all__')}
              disabled={busyKey === '__all__'}
              onClick={() => void handleUpdateAll()}
            >
              {busyKey === '__all__' ? '更新中…' : '一键全部更新'}
            </button>
          </div>
        </div>
      )}

      {notice && (
        <div
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 12,
            backgroundColor: notice.type === 'error'
              ? 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 10%, transparent)'
              : 'var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.08))',
            border: `1px solid ${
              notice.type === 'error'
                ? 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 35%, transparent)'
                : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25))'
            }`,
            color: notice.type === 'error'
              ? 'var(--dsw-alias-state-error-primary, #dc2626)'
              : 'var(--dsw-alias-label-primary, inherit)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{notice.text}</span>
          <button
            type='button'
            onClick={() => setNotice(null)}
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 14 }}
          >
            ×
          </button>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <SegmentedControl
          size='md'
          value={tab}
          onChange={setTab}
          options={[
            { id: 'local', label: '已安装', count: localSkills.length },
            { id: 'discover', label: '市场' },
          ]}
        />
      </div>

      {tab === 'local' ? (
        <div
          key='tab-local'
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            flex: 1,
            minHeight: 0,
            animation: 'dshRadarFadeIn 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', flexShrink: 0 }}>
            <input
              type='text'
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder='过滤本地 Skill 名称或描述…'
              style={s.input}
            />
            <SegmentedControl
              value={localFilter}
              onChange={setLocalFilter}
              options={[
                { id: 'all', label: '全部' },
                { id: 'enabled', label: '已启用' },
                { id: 'updates', label: `待更新 (${updatesCount})` },
              ]}
            />
          </div>

          <div style={s.listScrollArea}>
            {loadingLocal ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--dsh-text-muted, #a1a1aa)' }}>正在加载本地 Skills…</div>
            ) : filteredLocal.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--dsh-text-muted, #6b7280)' }}>
                暂无已安装的 Skill，可以切换到「市场」搜索并安装新技能。
              </div>
            ) : (
              <div
                key={`local-${localFilter}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                  animation: 'dshRadarFadeIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
              <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>我的 Skills</span>
                    <span style={s.tabCount(false)}>{customSkills.length}</span>
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--dsw-alias-label-secondary, #6b7280)' }}>
                    支持启停、更新与卸载
                  </span>
                </div>
                {customSkills.length === 0 ? (
                  <div
                    style={{
                      ...s.card,
                      justifyContent: 'center',
                      padding: '18px 14px',
                      color: 'var(--dsw-alias-label-secondary, #6b7280)',
                      fontSize: 12,
                    }}
                  >
                    暂无自行安装的 Skill，可前往「市场」搜索并安装。
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {customSkills.map(renderSkillCard)}
                  </div>
                )}
              </section>

              {builtinSkills.length > 0 && (
                <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>DSH 内置 Skills</span>
                      <span style={s.tabCount(false)}>{builtinSkills.length}</span>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--dsw-alias-label-secondary, #6b7280)' }}>
                      只读
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {builtinSkills.map(renderSkillCard)}
                  </div>
                </section>
              )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          key='tab-discover'
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            flex: 1,
            minHeight: 0,
            animation: 'dshRadarFadeIn 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void runSearch(remoteQuery)
            }}
            style={{ display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap', alignItems: 'center' }}
          >
            <input
              type='text'
              value={remoteQuery}
              onChange={(e) => setRemoteQuery(e.target.value)}
              placeholder='输入关键词搜索技能（至少 2 个字符）…'
              style={s.input}
            />
            <button
              type='submit'
              data-variant={'primary'} style={{ ...s.btn('primary', searchingRemote), display: 'inline-flex', alignItems: 'center', gap: 6 }}
              disabled={searchingRemote}
            >
              {searchingRemote && <Spinner size={13} />}
              <span>{searchingRemote ? '搜索中…' : '搜索'}</span>
            </button>
            {(hasSearched || remoteQuery.trim().length > 0) && (
              <button
                type='button'
                data-variant={'secondary'}
                style={s.btn('secondary', searchingRemote)}
                disabled={searchingRemote}
                onClick={handleResetRemoteSearch}
              >
                重置
              </button>
            )}
          </form>

          {hasSearched && !searchingRemote && remoteSkills.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--dsw-alias-label-secondary, #6b7280)' }}>
                共 {sortedRemote.length} 个结果
              </span>
              <SegmentedControl
                value={remoteSort}
                onChange={setRemoteSort}
                options={[
                  { id: 'default', label: '相关度' },
                  { id: 'installs-desc', label: '安装量 ↓' },
                  { id: 'installs-asc', label: '安装量 ↑' },
                  { id: 'name-asc', label: '名称 A-Z' },
                ]}
              />
            </div>
          )}

          <div style={s.listScrollArea}>
            {searchingRemote ? (
              <div
                style={{
                  padding: '36px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  color: 'var(--dsh-text-muted, #6b7280)',
                }}
              >
                <Spinner size={22} />
                <span>正在搜索…</span>
              </div>
            ) : !hasSearched ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--dsh-text-muted, #6b7280)' }}>输入关键词后点击搜索，即可查找并安装新技能。</div>
            ) : remoteSkills.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--dsh-text-muted, #a1a1aa)' }}>未找到匹配的 Skill，试试其他关键词。</div>
            ) : (
              <div
                key={`remote-${remoteSort}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  animation: 'dshRadarFadeIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {sortedRemote.map((item) => {
                  const installing = busyKey === `install:${item.id}`
                  return (
                    <div key={item.id} style={s.card}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</span>
                          <span
                            title={`${item.installs.toLocaleString()} 次安装`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 11,
                              fontWeight: 500,
                              fontVariantNumeric: 'tabular-nums',
                              color: 'var(--dsw-alias-label-secondary, #6b7280)',
                              backgroundColor: 'var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1))',
                              padding: '2px 7px',
                              borderRadius: 6,
                              lineHeight: '16px',
                            }}
                          >
                            <svg width='11' height='11' viewBox='0 0 16 16' fill='none' aria-hidden='true'>
                              <path
                                d='M8 2.5v7.5m0 0L5 7m3 3l3-3M3 13h10'
                                stroke='currentColor'
                                strokeWidth='1.5'
                                strokeLinecap='round'
                                strokeLinejoin='round'
                              />
                            </svg>
                            <span>{formatInstalls(item.installs)}</span>
                          </span>
                          {item.installed && <span style={s.badge('green')}>已安装</span>}
                          {item.updateAvailable && <span style={s.badge('amber')}>有更新</span>}
                          {!item.githubSupported && <span style={s.badge('muted')}>暂不支持直接安装</span>}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--dsw-alias-label-secondary, #6b7280)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          {item.skillId && item.skillId !== item.name && <span>ID: {item.skillId}</span>}
                          {item.githubSupported && (
                            <a
                              href={`https://github.com/${item.source}`}
                              target='_blank'
                              rel='noopener noreferrer'
                              style={{
                                color: 'var(--dsw-alias-label-secondary, #6b7280)',
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                              }}
                            >
                              <svg width='13' height='13' viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
                                <path d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z' />
                              </svg>
                              <span style={{ textDecoration: 'underline', textUnderlineOffset: 2 }}>
                                https://github.com/{item.source}
                              </span>
                              <svg width='11' height='11' viewBox='0 0 16 16' fill='none' aria-hidden='true'>
                                <path
                                  d='M6 3H3.5A1.5 1.5 0 0 0 2 4.5v8A1.5 1.5 0 0 0 3.5 14h8a1.5 1.5 0 0 0 1.5-1.5V10M9.5 2H14m0 0v4.5M14 2L7.5 8.5'
                                  stroke='currentColor'
                                  strokeWidth='1.4'
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                />
                              </svg>
                            </a>
                          )}
                        </div>
                      {installing && installProgress?.id === item.id && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 6 }}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontSize: 11,
                              color: 'var(--dsw-alias-label-secondary, #6b7280)',
                            }}
                          >
                            <span>{installProgress.stage}</span>
                            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{installProgress.percent}%</span>
                          </div>
                          <div
                            style={{
                              width: '100%',
                              height: 5,
                              borderRadius: 999,
                              backgroundColor: 'var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${installProgress.percent}%`,
                                height: '100%',
                                borderRadius: 999,
                                backgroundColor: 'var(--dsw-alias-label-primary, #18181b)',
                                transition: 'width 0.3s ease',
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      {item.updateAvailable && item.localName ? (
                        <button
                          type='button'
                          data-variant={'warning'} style={s.btn('warning', busyKey === `update:${item.localName}`)}
                          disabled={busyKey === `update:${item.localName}`}
                          onClick={() => void handleUpdateOne(item.localName!)}
                        >
                          更新
                        </button>
                      ) : (
                        <button
                          type='button'
                          data-variant={item.installed ? 'secondary' : 'primary'} style={{
                            ...s.btn(item.installed ? 'secondary' : 'primary', installing || !item.githubSupported),
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                          }}
                          disabled={installing || !item.githubSupported}
                          onClick={() => void handleInstall(item)}
                        >
                          {installing && <Spinner size={12} />}
                          <span>{installing ? '安装中…' : item.installed ? '重新安装' : '安装到本地'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  )
}
