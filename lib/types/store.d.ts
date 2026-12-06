import type { RadarState, TrackedSkillRecord } from './protocol.ts';
export declare function resolveDshHome(): string;
export declare function resolveSkillsRoot(dshHome?: string): string;
export declare function resolveStateFile(dshHome?: string): string;
export declare class RadarStore {
    private readonly filePath;
    private state;
    private loaded;
    constructor(filePath?: string);
    load(): Promise<RadarState>;
    save(): Promise<void>;
    getState(): Promise<RadarState>;
    upsertTracked(record: TrackedSkillRecord): Promise<void>;
    removeTracked(localName: string): Promise<void>;
    getTracked(localName: string): Promise<TrackedSkillRecord | undefined>;
    listTracked(): Promise<TrackedSkillRecord[]>;
    setLastGlobalCheckAt(ts: number): Promise<void>;
}
//# sourceMappingURL=store.d.ts.map