import React from 'react'
import { RADAR_CONFIG_DEFAULTS, type RadarConfig } from '../protocol.ts'

export interface SkillRadarSettingsState {
  value: RadarConfig
  onChange: (next: Partial<RadarConfig>) => void
}

export class SkillRadarSettingsController {
  private readonly scope: {
    get(): RadarConfig | undefined
    patch?(next: Partial<RadarConfig>): void
    set?(next: RadarConfig): void
  }

  constructor(scope: SkillRadarSettingsController['scope']) {
    this.scope = scope
  }

  inject(): SkillRadarSettingsState {
    const current = { ...RADAR_CONFIG_DEFAULTS, ...(this.scope.get() ?? {}) }
    return {
      value: current,
      onChange: (next) => {
        if (this.scope.patch) {
          this.scope.patch(next)
        } else if (this.scope.set) {
          this.scope.set({ ...current, ...next })
        }
      },
    }
  }
}

export function SkillRadarSettingsCard({ value, onChange }: SkillRadarSettingsState) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0', fontSize: 13 }}>
      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span>启用技能雷达插件</span>
        <input
          type='checkbox'
          checked={value.enabled}
          onChange={(e) => onChange({ enabled: e.target.checked })}
        />
      </label>
      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span>显示顶部更新提醒横幅</span>
        <input
          type='checkbox'
          checked={value.showUpdateBanner}
          onChange={(e) => onChange({ showUpdateBanner: e.target.checked })}
        />
      </label>
      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span>自动检测间隔（分钟）</span>
        <input
          type='number'
          min={5}
          max={1440}
          value={value.autoCheckIntervalMinutes}
          onChange={(e) => onChange({ autoCheckIntervalMinutes: Math.max(5, Number(e.target.value) || 60) })}
          style={{ width: 90, padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.16)', background: 'transparent', color: 'inherit' }}
        />
      </label>
    </div>
  )
}
