import type { ConnectionFetchRoute } from '@deepseek-ai/dsh-client-connection';
import type { SkillSummary } from '@deepseek-ai/dsh-skill';
import type { RadarStore } from './store.ts';
import type { UpdateChecker } from './update-checker.ts';
export interface RadarRouteDeps {
    skillsRoot: string;
    store: RadarStore;
    checker: UpdateChecker;
    getRegistrySkills: () => Promise<readonly SkillSummary[]>;
    getRegistrySkillContent: (name: string) => Promise<string | undefined>;
    invalidateSkills: () => void;
}
export declare function makeRadarFetchRoutes(deps: RadarRouteDeps): ConnectionFetchRoute[];
//# sourceMappingURL=routes.d.ts.map