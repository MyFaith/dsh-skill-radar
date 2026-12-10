import React, { useEffect, useState } from 'react'
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots'
import { ENTRY_ID, PACKAGE_NAME, type RadarConfig, type RadarStatus } from '../protocol.ts'
import { SkillRadarApi } from './api.ts'
import { IconSkillRadar16 } from './icons.tsx'
import { en, zh, type RadarLocaleKey } from './locales.ts'
import { SkillRadarPanel } from './SkillRadarPanel.tsx'
import { SkillRadarSettingsCard, SkillRadarSettingsController } from './SkillRadarSettingsCard.tsx'

interface SlotRegistration {
  name: string
  key?: string
  id?: string
  order?: number
  label?: () => string
  locale?: string
  inject?: () => object
}

interface SlotsFace {
  inject(key: string, factory: () => () => void): () => void
  register(spec: SlotRegistration, component?: unknown): () => void
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    slots: SlotsFace
  }
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'dsh-skill-radar': RadarLocaleKey
  }
}

const NS = PACKAGE_NAME

export const inject = ['slots', 'locale', 'connection', 'remote', 'configForms']

function SidebarRadarIcon({
  api,
  subscribeStatus,
}: {
  api: SkillRadarApi
  subscribeStatus: (listener: (st: RadarStatus) => void) => () => void
}) {
  const [hasUpdates, setHasUpdates] = useState(false)

  useEffect(() => {
    let active = true
    const applyStatus = (st: RadarStatus) => {
      if (active) setHasUpdates(st.updatesAvailableCount > 0)
    }
    const unsubscribe = subscribeStatus(applyStatus)
    const poll = () => {
      void api.getStatus().then(applyStatus).catch(() => {})
    }
    poll()
    const timer = setInterval(poll, 60_000)
    return () => {
      active = false
      unsubscribe()
      clearInterval(timer)
    }
  }, [api, subscribeStatus])

  return <IconSkillRadar16 size={16} hasUpdates={hasUpdates} />
}

export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-skill-radar: dictionaries')
  const t = ctx.locale.bind(NS)
  const api = new SkillRadarApi()
  const statusListeners = new Set<(st: RadarStatus) => void>()
  const subscribeStatus = (listener: (st: RadarStatus) => void) => {
    statusListeners.add(listener)
    return () => {
      statusListeners.delete(listener)
    }
  }
  const notifyStatus = (st: RadarStatus) => {
    for (const listener of statusListeners) {
      listener(st)
    }
  }
  const scope = ctx.configForms.get<RadarConfig>(ENTRY_ID)
  const settingsCard = new SkillRadarSettingsController(scope as unknown as ConstructorParameters<typeof SkillRadarSettingsController>[0])

  ctx.effect(
    () => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
      name: 'plugins.bundle.config',
      key: PACKAGE_NAME,
      locale: NS,
      inject: () => settingsCard.inject(),
    }, SkillRadarSettingsCard)),
    'dsh-skill-radar: plugin config',
  )

  ctx.effect(
    () => ctx.slots.inject('settings.section', () => ctx.slots.register({
      name: 'settings.section',
      id: ENTRY_ID,
      order: 13,
      label: () => t('entry.label'),
      locale: NS,
      inject: () => ({}),
    }, () => <SkillRadarPanel api={api} title={t('entry.label')} mode='settings' onStatusChange={notifyStatus} />)),
    'dsh-skill-radar: settings section',
  )

  ctx.effect(
    () => ctx.slots.inject('main', () => ctx.slots.register({
      name: 'main',
      key: ENTRY_ID,
      locale: NS,
      inject: () => ({}),
    }, () => <SkillRadarPanel api={api} title={t('entry.label')} mode='sidebar' onStatusChange={notifyStatus} />)),
    'dsh-skill-radar: sidebar main panel',
  )

  ctx.effect(
    () => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
      name: 'sidebar.panellist',
      id: ENTRY_ID,
      order: 31,
      label: () => t('entry.label'),
      locale: NS,
    }, () => <SidebarRadarIcon api={api} subscribeStatus={subscribeStatus} />)),
    'dsh-skill-radar: sidebar entry',
  )

  ctx.effect(
    () => ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
      name: 'settings.section.icon',
      id: ENTRY_ID,
      order: 0,
      inject: () => ({}),
    }, (owner: { size: number }) => <IconSkillRadar16 size={owner.size} />)),
    'dsh-skill-radar: settings section icon',
  )
}
