import { type CheckUpdatesResult, type LocalSkillItem, type RadarStatus, type RemoteSkillItem } from '../protocol.ts';
export declare class SkillRadarApi {
    getStatus(): Promise<RadarStatus>;
    getLocalSkills(): Promise<{
        skills: LocalSkillItem[];
        skillsDir: string;
    }>;
    getSkillDoc(name: string, file?: string): Promise<{
        name: string;
        file?: string;
        content: string;
        path?: string;
    }>;
    searchSkillsSh(query: string, limit?: number): Promise<{
        query: string;
        skills: RemoteSkillItem[];
    }>;
    installSkill(source: string, skillId: string, installs?: number): Promise<{
        ok: boolean;
    }>;
    inspectRepoSkills(source: string): Promise<{
        source: string;
        skills: Array<{
            skillId: string;
            description: string;
            repoSubpath: string;
            content: string;
            installed: boolean;
        }>;
    }>;
    installRepoSkills(source: string, skillIds?: string[]): Promise<{
        ok: boolean;
        count: number;
        installed: string[];
    }>;
    checkUpdates(): Promise<CheckUpdatesResult>;
    updateSkill(localName: string): Promise<{
        ok: boolean;
    }>;
    updateAll(): Promise<{
        ok: boolean;
        updated: string[];
        errors: Array<{
            localName: string;
            message: string;
        }>;
    }>;
    toggleSkill(name: string, enabled: boolean): Promise<{
        ok: boolean;
    }>;
    deleteSkill(name: string): Promise<{
        ok: boolean;
    }>;
}
//# sourceMappingURL=api.d.ts.map