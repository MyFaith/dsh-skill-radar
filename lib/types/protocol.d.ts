export declare const ENTRY_ID = "skill-radar";
export declare const PACKAGE_NAME = "dsh-skill-radar";
export declare const API_ROOT = "/api/skill-radar";
export interface RadarConfig {
    enabled: boolean;
    autoCheckIntervalMinutes: number;
    showUpdateBanner: boolean;
}
export declare const RADAR_CONFIG_DEFAULTS: RadarConfig;
export interface TrackedSkillRecord {
    /** Key in store, e.g. `${source}/${skillId}` or `localName` */
    skillId: string;
    localName: string;
    /** GitHub owner/repo or source string from skills.sh */
    source: string;
    /** Subdirectory inside the repo where SKILL.md lives ('.' for root) */
    repoSubpath: string;
    commitSha: string;
    localHash: string;
    installedAt: number;
    lastCheckedAt: number;
    updateAvailable: boolean;
    latestCommitSha?: string;
    installs?: number;
}
export interface RadarState {
    version: 1;
    lastGlobalCheckAt?: number;
    tracked: Record<string, TrackedSkillRecord>;
}
export interface LocalSkillItem {
    name: string;
    description: string;
    path: string;
    enabled: boolean;
    origin: 'dsh' | 'tracked' | 'builtin' | 'external';
    sourceLabel?: string;
    readonly?: boolean;
    tracked?: TrackedSkillRecord;
    updateAvailable: boolean;
}
export interface RemoteSkillItem {
    id: string;
    source: string;
    skillId: string;
    name: string;
    installs: number;
    installed: boolean;
    updateAvailable: boolean;
    localName?: string;
    githubSupported: boolean;
}
export interface TrashedSkillItem {
    id: string;
    name: string;
    description: string;
    path: string;
    trashedAt: number;
    wasEnabled: boolean;
    tracked?: TrackedSkillRecord;
}
export interface RadarStatus {
    totalLocal: number;
    enabledCount: number;
    trackedCount: number;
    updatesAvailableCount: number;
    trashCount: number;
    lastGlobalCheckAt?: number;
    checking: boolean;
    skillsDir: string;
}
export interface CheckUpdatesResult {
    checked: number;
    updatesAvailable: number;
    errors: Array<{
        localName: string;
        message: string;
    }>;
    lastGlobalCheckAt: number;
}
//# sourceMappingURL=protocol.d.ts.map