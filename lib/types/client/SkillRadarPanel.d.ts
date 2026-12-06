import React from 'react';
import type { RadarStatus } from '../protocol.ts';
import type { SkillRadarApi } from './api.ts';
export interface SkillRadarPanelProps {
    api: SkillRadarApi;
    title?: string;
    mode?: 'settings' | 'sidebar';
    showBanner?: boolean;
    onStatusChange?: (status: RadarStatus) => void;
}
export declare function SkillRadarPanel({ api, title, showBanner, onStatusChange }: SkillRadarPanelProps): React.JSX.Element;
//# sourceMappingURL=SkillRadarPanel.d.ts.map