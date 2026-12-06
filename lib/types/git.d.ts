export declare function isValidGithubRepo(source: string): boolean;
export declare function fetchRemoteHeadSha(source: string): Promise<string>;
export declare function computeDirHash(dir: string): Promise<string>;
export interface InstallSkillResult {
    localName: string;
    repoSubpath: string;
    commitSha: string;
    localHash: string;
    installedPath: string;
}
export declare function cloneAndInstallSkill(source: string, skillId: string, skillsRoot: string, preferredLocalName?: string): Promise<InstallSkillResult>;
export declare function checkRemoteSkillHash(source: string, repoSubpath: string): Promise<{
    commitSha: string;
    remoteHash: string;
}>;
//# sourceMappingURL=git.d.ts.map