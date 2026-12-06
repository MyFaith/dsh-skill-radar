import type { CheckUpdatesResult, TrackedSkillRecord } from './protocol.ts';
import type { RadarStore } from './store.ts';
export declare class UpdateChecker {
    private readonly store;
    private running;
    constructor(store: RadarStore);
    isChecking(): boolean;
    checkAll(): Promise<CheckUpdatesResult>;
    updateSkill(localName: string, skillsRoot: string): Promise<TrackedSkillRecord>;
    updateAll(skillsRoot: string): Promise<{
        updated: string[];
        errors: Array<{
            localName: string;
            message: string;
        }>;
    }>;
}
//# sourceMappingURL=update-checker.d.ts.map