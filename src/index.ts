import type { Context, Volatile } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection'
import type {} from '@deepseek-ai/dsh-skill'
import z from '@deepseek-ai/schemastery'
import { RADAR_CONFIG_DEFAULTS } from './protocol.ts'
import { makeRadarFetchRoutes } from './routes.ts'
import { RadarStore, resolveSkillsRoot } from './store.ts'
import { UpdateChecker } from './update-checker.ts'

export const name = 'skill-radar'

export const inject = ['skills']

export interface Config {
  enabled: Volatile<boolean>
  autoCheckIntervalMinutes: Volatile<number>
  showUpdateBanner: Volatile<boolean>
}

export const Config = z.object({
  enabled: z.boolean()
    .default(RADAR_CONFIG_DEFAULTS.enabled)
    .volatile()
    .description('启用技能雷达插件功能与路由'),
  autoCheckIntervalMinutes: z.number()
    .min(5)
    .max(1440)
    .default(RADAR_CONFIG_DEFAULTS.autoCheckIntervalMinutes)
    .volatile()
    .description('自动检测 Skill 更新的时间间隔（分钟）'),
  showUpdateBanner: z.boolean()
    .default(RADAR_CONFIG_DEFAULTS.showUpdateBanner)
    .volatile()
    .description('检测到更新时在面板顶部显示提醒横幅'),
})

export function apply(ctx: Context, config: Config): void {
  const skillsRoot = resolveSkillsRoot()
  const store = new RadarStore()
  const checker = new UpdateChecker(store)

  // Register transport-agnostic /api/skill-radar/* routes on connection.fetch
  // so both Electron (IPC) and Web browser requests reach the handlers.
  ctx.inject(['connection'], (host) => {
    if (!config.enabled) return
    const disposers = makeRadarFetchRoutes({
      skillsRoot,
      store,
      checker,
      getRegistrySkills: async () => {
        try {
          return (await host.get('skills')?.list()) ?? []
        } catch {
          return []
        }
      },
      getRegistrySkillContent: async (skillName) => {
        try {
          const def = await host.get('skills')?.get(skillName)
          return def?.content
        } catch {
          return undefined
        }
      },
      invalidateSkills: () => {
        try {
          const skillsSvc = host.get('skills') as unknown as { invalidate?: () => void } | undefined
          skillsSvc?.invalidate?.()
        } catch {
          // ignore if registry does not expose invalidate
        }
      },
    }).map((route) => host.connection.fetch.register(route))

    return () => {
      for (const dispose of disposers) {
        void dispose()
      }
    }
  })

  // Background periodic update check
  ctx.effect(() => {
    if (!config.enabled) return () => {}
    const minutes = Number(config.autoCheckIntervalMinutes) || RADAR_CONFIG_DEFAULTS.autoCheckIntervalMinutes
    if (minutes <= 0) return () => {}

    const initialTimer = setTimeout(() => {
      void checker.checkAll().catch(() => {})
    }, 10_000)

    const intervalMs = Math.max(minutes, 5) * 60 * 1000
    const periodicTimer = setInterval(() => {
      void checker.checkAll().catch(() => {})
    }, intervalMs)

    return () => {
      clearTimeout(initialTimer)
      clearInterval(periodicTimer)
    }
  }, 'dsh-skill-radar: auto-check')
}
