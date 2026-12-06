import type { SkillSummary } from '@deepseek-ai/dsh-skill';
import type { LocalSkillItem } from './protocol.ts';
import type { RadarStore } from './store.ts';
export declare function listLocalSkills(skillsRoot: string, store: RadarStore, registrySkills?: readonly SkillSummary[]): Promise<LocalSkillItem[]>;
export declare function toggleLocalSkill(skillsRoot: string, name: string, enabled: boolean): Promise<void>;
export declare function trashLocalSkill(skillsRoot: string, name: string, store: RadarStore): Promise<void>;
//# sourceMappingURL=local-skills.d.ts.map