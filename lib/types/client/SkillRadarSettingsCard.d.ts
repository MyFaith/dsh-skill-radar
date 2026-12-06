import React from 'react';
import { type RadarConfig } from '../protocol.ts';
export interface SkillRadarSettingsState {
    value: RadarConfig;
    onChange: (next: Partial<RadarConfig>) => void;
}
export declare class SkillRadarSettingsController {
    private readonly scope;
    constructor(scope: SkillRadarSettingsController['scope']);
    inject(): SkillRadarSettingsState;
}
export declare function SkillRadarSettingsCard({ value, onChange }: SkillRadarSettingsState): React.JSX.Element;
//# sourceMappingURL=SkillRadarSettingsCard.d.ts.map