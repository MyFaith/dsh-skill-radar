import type { SkillSummary } from '@deepseek-ai/dsh-skill';
import type { LocalSkillItem, TrashedSkillItem } from './protocol.ts';
import type { RadarStore } from './store.ts';
export declare function listLocalSkills(skillsRoot: string, store: RadarStore, registrySkills?: readonly SkillSummary[]): Promise<LocalSkillItem[]>;
export declare function toggleLocalSkill(skillsRoot: string, name: string, enabled: boolean): Promise<void>;
export declare function trashLocalSkill(skillsRoot: string, name: string, store: RadarStore): Promise<void>;
export declare function listTrashedSkills(skillsRoot: string): Promise<TrashedSkillItem[]>;
export declare function restoreTrashedSkill(skillsRoot: string, id: string, store: RadarStore): Promise<{
    name: string;
    enabled: boolean;
}>;
export declare function deleteTrashedSkill(skillsRoot: string, id: string): Promise<void>;
export declare function emptyTrash(skillsRoot: string): Promise<{
    count: number;
}>;
//# sourceMappingURL=local-skills.d.ts.map