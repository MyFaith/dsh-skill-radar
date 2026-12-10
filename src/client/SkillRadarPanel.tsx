import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { LocalSkillItem, RadarStatus, RemoteSkillItem, TrashedSkillItem } from '../protocol.ts'
import type { SkillRadarApi } from './api.ts'
import { MarkdownView } from './MarkdownView.tsx'

export interface SkillRadarPanelProps {
  api: SkillRadarApi
  title?: string
  mode?: 'settings' | 'sidebar'
  showBanner?: boolean
  onStatusChange?: (status: RadarStatus) => void
}

type TabId = 'local' | 'discover' | 'trash'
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

function IconDoc14() {
  return (
    <svg width='14' height='14' viewBox='0 0 16 16' fill='none' aria-hidden='true'>
      <path
        d='M4 2.5h5.2L12.5 5.8V13a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z'
        stroke='currentColor'
        strokeWidth='1.35'
        strokeLinejoin='round'
      />
      <path d='M9 2.5V6h3.5M5.5 8.5h5M5.5 11h3.5' stroke='currentColor' strokeWidth='1.35' strokeLinecap='round' />
    </svg>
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
    paddingRight: 6,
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
  trashSkills: [] as TrashedSkillItem[],
  status: null as RadarStatus | null,
  loadedOnce: false,
}

export function SkillRadarPanel({ api, title = '技能雷达', showBanner = true, onStatusChange }: SkillRadarPanelProps) {
  const [tab, setTabState] = useState<TabId>(QUICK_STATE.tab)
  const [status, setStatusState] = useState<RadarStatus | null>(QUICK_STATE.status)
  const [localSkills, setLocalSkillsState] = useState<LocalSkillItem[]>(QUICK_STATE.localSkills)
  const [trashSkills, setTrashSkillsState] = useState<TrashedSkillItem[]>(QUICK_STATE.trashSkills)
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
  const setTrashSkills = useCallback((next: TrashedSkillItem[]) => {
    QUICK_STATE.trashSkills = next
    setTrashSkillsState(next)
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
  const [installModal, setInstallModal] = useState<{
    item: RemoteSkillItem
    loading: boolean
    error?: string
    skills: Array<{ skillId: string; description: string; repoSubpath: string; content: string; installed: boolean }>
    selected: Set<string>
  } | null>(null)
  const [docModal, setDocModal] = useState<{
    skillName?: string
    currentFile?: string
    title: string
    subtitle?: string
    loading: boolean
    content: string
    error?: string
    copied?: boolean
    raw?: boolean
    repoSource?: string
    repoSubpath?: string
    history?: Array<{ title: string; subtitle?: string; content: string; file?: string }>
  } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [confirmTrashDelete, setConfirmTrashDelete] = useState<string | null>(null)
  const [confirmEmptyTrash, setConfirmEmptyTrash] = useState(false)
  const [notice, setNotice] = useState<{ type: 'info' | 'error'; text: string } | null>(null)

  const refreshLocal = useCallback(async () => {
    if (!QUICK_STATE.loadedOnce) setLoadingLocal(true)
    try {
      const [st, list, trash] = await Promise.all([api.getStatus(), api.getLocalSkills(), api.getTrash()])
      setStatus(st)
      setLocalSkills(list.skills)
      setTrashSkills(trash.skills)
      onStatusChange?.(st)
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setLoadingLocal(false)
    }
  }, [api, onStatusChange, setLocalSkills, setStatus, setTrashSkills])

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

  const handleOpenLocalDoc = async (item: LocalSkillItem, relFile = 'SKILL.md', pushHistory = false) => {
    const prevSnapshot =
      pushHistory && docModal && !docModal.loading && !docModal.error
        ? [
            ...(docModal.history ?? []),
            {
              title: docModal.title,
              subtitle: docModal.subtitle,
              content: docModal.content,
              file: docModal.currentFile,
            },
          ]
        : []

    setDocModal({
      skillName: item.name,
      currentFile: relFile,
      title: `${item.name} · ${relFile}`,
      subtitle: item.path,
      loading: true,
      content: '',
      history: prevSnapshot,
    })
    try {
      const res = await api.getSkillDoc(item.name, relFile)
      setDocModal((prev) => ({
        skillName: item.name,
        currentFile: relFile,
        title: `${item.name} · ${relFile}`,
        subtitle: res.path || item.path,
        loading: false,
        content: res.content,
        history: prev?.history ?? prevSnapshot,
      }))
    } catch (err) {
      setDocModal((prev) =>
        prev
          ? {
              ...prev,
              loading: false,
              error: err instanceof Error ? err.message : String(err),
            }
          : null,
      )
    }
  }

  const handleOpenPreviewDoc = (
    skillId: string,
    content: string,
    subtitle?: string,
    repoSource?: string,
    repoSubpath?: string,
  ) => {
    setDocModal({
      title: `${skillId} · SKILL.md`,
      subtitle,
      loading: false,
      content,
      repoSource,
      repoSubpath,
    })
  }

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
      setRemoteSkills(
        QUICK_STATE.remoteSkills.map((sk) =>
          sk.localName === localName ? { ...sk, installed: true, updateAvailable: false } : sk,
        ),
      )
      setNotice({ type: 'info', text: `已更新 ${localName} 到最新版本` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusyKey(null)
    }
  }

  const openInstallModal = async (item: RemoteSkillItem) => {
    setNotice(null)
    setInstallModal({
      item,
      loading: true,
      skills: [],
      selected: new Set([item.skillId]),
    })
    try {
      const res = await api.inspectRepoSkills(item.source)
      const sorted = [...res.skills].sort((a, b) => {
        if (a.skillId === item.skillId) return -1
        if (b.skillId === item.skillId) return 1
        return a.skillId.localeCompare(b.skillId)
      })
      const defaultSelected = new Set<string>()
      if (sorted.some((sItem) => sItem.skillId === item.skillId)) {
        defaultSelected.add(item.skillId)
      } else if (sorted.length > 0) {
        defaultSelected.add(sorted[0].skillId)
      }
      setInstallModal({
        item,
        loading: false,
        skills: sorted,
        selected: defaultSelected,
      })
    } catch (err) {
      setInstallModal((prev) =>
        prev
          ? {
              ...prev,
              loading: false,
              error: err instanceof Error ? err.message : String(err),
            }
          : null,
      )
    }
  }

  const handleConfirmInstallModal = async () => {
    if (!installModal) return
    const { item, selected } = installModal
    const skillIds = Array.from(selected)
    if (skillIds.length === 0) return

    setBusyKey(`install:${item.id}`)
    setNotice(null)
    setInstallModal(null)
    setInstallProgress({ id: item.id, percent: 15, stage: '正在连接远程仓库…' })

    const timer = setInterval(() => {
      setInstallProgress((prev) => {
        if (!prev || prev.id !== item.id) return prev
        if (prev.percent < 45) {
          return { ...prev, percent: prev.percent + 10, stage: '正在克隆仓库…' }
        }
        if (prev.percent < 78) {
          return { ...prev, percent: prev.percent + 7, stage: `正在提取所选 ${skillIds.length} 个 Skill…` }
        }
        if (prev.percent < 92) {
          return { ...prev, percent: prev.percent + 3, stage: '正在写入 ~/.dsh/skills…' }
        }
        return prev
      })
    }, 450)

    try {
      const res = await api.installRepoSkills(item.source, skillIds)
      clearInterval(timer)
      setInstallProgress({ id: item.id, percent: 100, stage: '安装完成' })
      await refreshLocal()
      const installedIdSet = new Set(skillIds)
      setRemoteSkills(
        QUICK_STATE.remoteSkills.map((sk) =>
          sk.source === item.source && installedIdSet.has(sk.skillId)
            ? { ...sk, installed: true, updateAvailable: false, localName: sk.localName ?? sk.skillId }
            : sk,
        ),
      )
      setNotice({
        type: 'info',
        text: `已安装 ${res.count} 个 Skill：${res.installed.join('、')}`,
      })
    } catch (err) {
      clearInterval(timer)
      setNotice({
        type: 'error',
        text: `安装失败: ${err instanceof Error ? err.message : String(err)}`,
      })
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

  const handleRestoreFromTrash = async (item: TrashedSkillItem) => {
    setBusyKey(`restore:${item.id}`)
    setNotice(null)
    try {
      const res = await api.restoreFromTrash(item.id)
      await refreshLocal()
      setNotice({ type: 'info', text: `已恢复 Skill "${res.name}"` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusyKey(null)
    }
  }

  const handleDeleteFromTrash = async (item: TrashedSkillItem) => {
    if (confirmTrashDelete !== item.id) {
      setConfirmTrashDelete(item.id)
      return
    }
    setConfirmTrashDelete(null)
    setBusyKey(`trash-delete:${item.id}`)
    setNotice(null)
    try {
      await api.deleteFromTrash(item.id)
      await refreshLocal()
      setNotice({ type: 'info', text: `已彻底删除 ${item.name}` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusyKey(null)
    }
  }

  const handleEmptyTrash = async () => {
    if (!confirmEmptyTrash) {
      setConfirmEmptyTrash(true)
      return
    }
    setConfirmEmptyTrash(false)
    setBusyKey('empty-trash')
    setNotice(null)
    try {
      const res = await api.emptyTrash()
      await refreshLocal()
      setNotice({ type: 'info', text: `已清空回收站（共清除 ${res.count} 个 Skill）` })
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
          <div
            title={item.description}
            style={{
              fontSize: 12,
              color: 'var(--dsw-alias-label-secondary, #6b7280)',
              lineHeight: 1.45,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {item.description}
          </div>
        )}
        <div style={{ fontSize: 11, color: 'var(--dsw-alias-label-secondary, #71717a)' }}>
          {item.path}
          {item.tracked?.commitSha ? ` · 版本 ${item.tracked.commitSha.slice(0, 7)}` : ''}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
        <button
          type='button'
          title='查看 SKILL.md'
          aria-label={`查看 ${item.name} 的 SKILL.md`}
          data-variant={'secondary'}
          style={{
            ...s.btn('secondary', false),
            padding: '6px 8px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => void handleOpenLocalDoc(item)}
        >
          <IconDoc14 />
        </button>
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
        .dsh-radar-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .dsh-radar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .dsh-radar-scroll::-webkit-scrollbar-thumb {
          background-color: color-mix(in srgb, var(--dsw-alias-label-secondary, #888) 35%, transparent);
          border-radius: 999px;
        }
        .dsh-radar-scroll::-webkit-scrollbar-thumb:hover {
          background-color: color-mix(in srgb, var(--dsw-alias-label-secondary, #888) 60%, transparent);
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
            { id: 'trash', label: '回收站', count: status?.trashCount ?? trashSkills.length },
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

          <div className='dsh-radar-scroll' style={s.listScrollArea}>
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
      ) : tab === 'discover' ? (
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

          <div className='dsh-radar-scroll' style={s.listScrollArea}>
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
                    <div key={item.id} style={{ display: 'flex', flexDirection: 'column' }}>
                      <div
                        style={{
                          ...s.card,
                          borderBottomLeftRadius: installModal?.item.id === item.id ? 0 : 10,
                          borderBottomRightRadius: installModal?.item.id === item.id ? 0 : 10,
                        }}
                      >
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
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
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
                          onClick={() => {
                            if (installModal?.item.id === item.id) {
                              setInstallModal(null)
                            } else {
                              void openInstallModal(item)
                            }
                          }}
                        >
                          {installing && <Spinner size={12} />}
                          <span>
                            {installing
                              ? '安装中…'
                              : installModal?.item.id === item.id
                                ? '收起'
                                : item.installed
                                  ? '重新获取'
                                  : '获取'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                  {installModal?.item.id === item.id && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '0 0 10px 10px',
                        border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
                        borderTop: 'none',
                        backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.03))',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        animation: 'dshRadarFadeIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      {installModal.error && (
                        <div
                          style={{
                            padding: '8px 12px',
                            borderRadius: 8,
                            fontSize: 12,
                            backgroundColor: 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 10%, transparent)',
                            border: '1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 35%, transparent)',
                            color: 'var(--dsw-alias-state-error-primary, #dc2626)',
                          }}
                        >
                          {installModal.error}
                        </div>
                      )}

                      {installModal.loading ? (
                        <div
                          style={{
                            padding: '18px 12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            color: 'var(--dsw-alias-label-secondary, #6b7280)',
                            fontSize: 12.5,
                          }}
                        >
                          <Spinner size={16} />
                          <span>正在扫描 {installModal.item.source} 内的 Skill…</span>
                        </div>
                      ) : installModal.skills.length > 0 && (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 12, color: 'var(--dsw-alias-label-secondary, #6b7280)' }}>
                              仓库内共 {installModal.skills.length} 个 Skill · 已选 {installModal.selected.size} 个
                            </span>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type='button'
                                data-variant={'secondary'}
                                style={s.btn('secondary', false)}
                                onClick={() => {
                                  setInstallModal((prev) =>
                                    prev ? { ...prev, selected: new Set(prev.skills.map((x) => x.skillId)) } : null,
                                  )
                                }}
                              >
                                全选
                              </button>
                              <button
                                type='button'
                                data-variant={'secondary'}
                                style={s.btn('secondary', false)}
                                onClick={() => {
                                  setInstallModal((prev) => (prev ? { ...prev, selected: new Set() } : null))
                                }}
                              >
                                清空
                              </button>
                            </div>
                          </div>

                          <div
                            className='dsh-radar-scroll'
                            style={{
                              maxHeight: 280,
                              overflowY: 'auto',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 6,
                              paddingRight: 4,
                            }}
                          >
                            {installModal.skills.map((sk) => {
                              const checked = installModal.selected.has(sk.skillId)
                              const isCurrent = sk.skillId === installModal.item.skillId
                              return (
                                <label
                                  key={sk.skillId}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    padding: '8px 10px',
                                    borderRadius: 8,
                                    border: `1px solid ${
                                      checked
                                        ? 'var(--dsw-alias-label-primary, #18181b)'
                                        : 'var(--dsw-alias-border-l2, rgba(128,128,128,0.2))'
                                    }`,
                                    backgroundColor: 'var(--dsw-alias-bg-layer-1, transparent)',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <input
                                    type='checkbox'
                                    checked={checked}
                                    onChange={() => {
                                      setInstallModal((prev) => {
                                        if (!prev) return null
                                        const next = new Set(prev.selected)
                                        if (next.has(sk.skillId)) next.delete(sk.skillId)
                                        else next.add(sk.skillId)
                                        return { ...prev, selected: next }
                                      })
                                    }}
                                    style={{ width: 15, height: 15, accentColor: 'var(--dsw-alias-label-primary, #18181b)', flexShrink: 0 }}
                                  />
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                      <span style={{ fontWeight: 600, fontSize: 13 }}>{sk.skillId}</span>
                                      {isCurrent && <span style={s.badge('blue')}>当前</span>}
                                      {sk.installed && <span style={s.badge('green')}>已安装</span>}
                                    </div>
                                    {sk.description && (
                                      <div
                                        title={sk.description}
                                        style={{
                                          fontSize: 11.5,
                                          color: 'var(--dsw-alias-label-secondary, #6b7280)',
                                          lineHeight: 1.45,
                                          display: '-webkit-box',
                                          WebkitLineClamp: 2,
                                          WebkitBoxOrient: 'vertical',
                                          overflow: 'hidden',
                                        }}
                                      >
                                        {sk.description}
                                      </div>
                                    )}
                                  </div>
                                  {sk.content && (
                                    <button
                                      type='button'
                                      title='查看 SKILL.md'
                                      aria-label={`查看 ${sk.skillId} 的 SKILL.md`}
                                      data-variant={'secondary'}
                                      style={{
                                        ...s.btn('secondary', false),
                                        padding: '5px 7px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                      }}
                                      onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        handleOpenPreviewDoc(
                                          sk.skillId,
                                          sk.content,
                                          `${installModal.item.source} · ${sk.repoSubpath}`,
                                          installModal.item.source,
                                          sk.repoSubpath,
                                        )
                                      }}
                                    >
                                      <IconDoc14 />
                                    </button>
                                  )}
                                </label>
                              )
                            })}
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 2 }}>
                            <button
                              type='button'
                              data-variant={'secondary'}
                              style={s.btn('secondary', false)}
                              onClick={() => setInstallModal(null)}
                            >
                              取消
                            </button>
                            <button
                              type='button'
                              data-variant={'primary'}
                              style={{
                                ...s.btn('primary', installModal.selected.size === 0),
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                              }}
                              disabled={installModal.selected.size === 0}
                              onClick={() => void handleConfirmInstallModal()}
                            >
                              确认安装 ({installModal.selected.size})
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  </div>
                )
              })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          key='tab-trash'
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            flex: 1,
            minHeight: 0,
            animation: 'dshRadarFadeIn 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexShrink: 0 }}>
            <span style={{ fontSize: 12, color: 'var(--dsw-alias-label-secondary, #6b7280)' }}>
              已删除的 Skill 暂存在 {status?.skillsDir ? `${status.skillsDir}/.trash` : '~/.dsh/skills/.trash'}，可恢复或彻底清除
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {confirmEmptyTrash && (
                <button
                  type='button'
                  data-variant={'secondary'}
                  style={s.btn('secondary', false)}
                  onClick={() => setConfirmEmptyTrash(false)}
                >
                  取消
                </button>
              )}
              <button
                type='button'
                data-variant={'danger'}
                style={s.btn('danger', trashSkills.length === 0 || busyKey === 'empty-trash')}
                disabled={trashSkills.length === 0 || busyKey === 'empty-trash'}
                onClick={() => void handleEmptyTrash()}
              >
                {busyKey === 'empty-trash'
                  ? '清空中…'
                  : confirmEmptyTrash
                    ? '确认清空?'
                    : '清空回收站'}
              </button>
            </div>
          </div>

          <div className='dsh-radar-scroll' style={s.listScrollArea}>
            {loadingLocal ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--dsh-text-muted, #a1a1aa)' }}>正在加载回收站…</div>
            ) : trashSkills.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--dsw-alias-label-secondary, #6b7280)', fontSize: 13 }}>
                回收站为空
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {trashSkills.map((item) => (
                  <div key={item.id} style={s.card}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</span>
                        <span style={s.badge(item.wasEnabled ? 'green' : 'muted')}>
                          {item.wasEnabled ? '原状态: 已启用' : '原状态: 已停用'}
                        </span>
                        {item.tracked && (
                          <span style={s.badge('muted')}>{item.tracked.source}</span>
                        )}
                        <span style={{ fontSize: 11, color: 'var(--dsw-alias-label-secondary, #6b7280)' }}>
                          删除于 {formatRelativeTime(item.trashedAt)}
                        </span>
                      </div>
                      {item.description && (
                        <div
                          title={item.description}
                          style={{
                            fontSize: 12,
                            color: 'var(--dsw-alias-label-secondary, #6b7280)',
                            lineHeight: 1.45,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {item.description}
                        </div>
                      )}
                      <div style={{ fontSize: 11, color: 'var(--dsw-alias-label-secondary, #71717a)' }}>
                        {item.path}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
                      <button
                        type='button'
                        data-variant={'secondary'}
                        style={s.btn('secondary', busyKey === `restore:${item.id}`)}
                        disabled={busyKey === `restore:${item.id}`}
                        onClick={() => void handleRestoreFromTrash(item)}
                      >
                        {busyKey === `restore:${item.id}` ? '恢复中…' : '恢复'}
                      </button>
                      <button
                        type='button'
                        data-variant={'danger'}
                        style={s.btn('danger', busyKey === `trash-delete:${item.id}`)}
                        disabled={busyKey === `trash-delete:${item.id}`}
                        onClick={() => void handleDeleteFromTrash(item)}
                      >
                        {confirmTrashDelete === item.id ? '确认删除?' : '彻底删除'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      </div>
      {docModal && (
        <div
          role='dialog'
          aria-modal='true'
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            backgroundColor: 'rgba(0, 0, 0, 0.52)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setDocModal(null)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 740,
              maxHeight: '84vh',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 12,
              backgroundColor: 'var(--dsw-alias-bg-layer-1, #ffffff)',
              color: 'var(--dsw-alias-label-primary, #18181b)',
              border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.25))',
              boxShadow: '0 20px 56px rgba(0, 0, 0, 0.28)',
              overflow: 'hidden',
              animation: 'dshRadarFadeIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{docModal.title}</span>
                {docModal.subtitle && (
                  <span style={{ fontSize: 11.5, color: 'var(--dsw-alias-label-secondary, #6b7280)', wordBreak: 'break-all' }}>
                    {docModal.subtitle}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                {docModal.history && docModal.history.length > 0 && (
                  <button
                    type='button'
                    data-variant={'secondary'}
                    style={s.btn('secondary', false)}
                    onClick={() => {
                      setDocModal((prev) => {
                        if (!prev || !prev.history || prev.history.length === 0) return prev
                        const nextHistory = [...prev.history]
                        const last = nextHistory.pop()!
                        return {
                          ...prev,
                          currentFile: last.file,
                          title: last.title,
                          subtitle: last.subtitle,
                          content: last.content,
                          error: undefined,
                          loading: false,
                          history: nextHistory,
                        }
                      })
                    }}
                  >
                    ← 返回
                  </button>
                )}
                {!docModal.loading && !docModal.error && docModal.content && (
                  <>
                    <button
                      type='button'
                      data-variant={'secondary'}
                      style={s.btn('secondary', false)}
                      onClick={() => setDocModal((prev) => (prev ? { ...prev, raw: !prev.raw } : null))}
                    >
                      {docModal.raw ? '渲染视图' : '查看源码'}
                    </button>
                    <button
                      type='button'
                      data-variant={'secondary'}
                      style={s.btn('secondary', false)}
                      onClick={() => {
                        void navigator.clipboard?.writeText(docModal.content).then(() => {
                          setDocModal((prev) => (prev ? { ...prev, copied: true } : null))
                          setTimeout(() => {
                            setDocModal((prev) => (prev ? { ...prev, copied: false } : null))
                          }, 1500)
                        })
                      }}
                    >
                      {docModal.copied ? '已复制' : '复制内容'}
                    </button>
                  </>
                )}
                <button
                  type='button'
                  onClick={() => setDocModal(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--dsw-alias-label-secondary, #6b7280)',
                    cursor: 'pointer',
                    fontSize: 18,
                    lineHeight: 1,
                    padding: 4,
                  }}
                >
                  ×
                </button>
              </div>
            </div>
            <div
              className='dsh-radar-scroll'
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                padding: '14px 16px',
              }}
            >
              {docModal.loading ? (
                <div style={{ padding: '32px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, color: 'var(--dsw-alias-label-secondary, #6b7280)' }}>
                  <Spinner size={20} />
                  <span>正在读取 SKILL.md…</span>
                </div>
              ) : docModal.error ? (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    fontSize: 12,
                    backgroundColor: 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 10%, transparent)',
                    border: '1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 35%, transparent)',
                    color: 'var(--dsw-alias-state-error-primary, #dc2626)',
                  }}
                >
                  {docModal.error}
                </div>
              ) : docModal.raw ? (
                <pre
                  style={{
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    fontSize: 12,
                    lineHeight: 1.65,
                    color: 'var(--dsw-alias-label-primary, inherit)',
                    backgroundColor: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.05))',
                    border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))',
                    borderRadius: 8,
                    padding: '12px 14px',
                  }}
                >
                  {docModal.content}
                </pre>
              ) : (
                <MarkdownView
                  content={docModal.content}
                  onOpenRelativeLink={
                    docModal.skillName
                      ? (relPath) => {
                          const clean = relPath.replace(/^\.\//, '').split('#')[0]
                          const baseDir = docModal.currentFile?.includes('/')
                            ? docModal.currentFile.slice(0, docModal.currentFile.lastIndexOf('/') + 1)
                            : ''
                          const resolved = `${baseDir}${clean}`
                          void handleOpenLocalDoc(
                            {
                              name: docModal.skillName!,
                              description: '',
                              path: docModal.subtitle || '',
                              enabled: true,
                              origin: 'dsh',
                              updateAvailable: false,
                            },
                            resolved,
                            true,
                          )
                        }
                      : undefined
                  }
                  resolveRelativeHref={
                    docModal.repoSource
                      ? (relPath) => {
                          const clean = relPath.replace(/^\.\//, '')
                          const prefix = docModal.repoSubpath && docModal.repoSubpath !== '.' ? `${docModal.repoSubpath}/` : ''
                          return `https://github.com/${docModal.repoSource}/blob/HEAD/${prefix}${clean}`
                        }
                      : undefined
                  }
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
