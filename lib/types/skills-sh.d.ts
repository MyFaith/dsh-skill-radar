import type { RemoteSkillItem, TrackedSkillRecord } from './protocol.ts';
export interface SkillsShRawItem {
    id: string;
    source: string;
    skillId: string;
    name: string;
    installs: number;
}
export declare function searchSkillsSh(query: string, limit?: number, trackedByKey?: Map<string, TrackedSkillRecord>): Promise<RemoteSkillItem[]>;
//# sourceMappingURL=skills-sh.d.ts.map