import type { Context as ClientContext } from '@deepseek-ai/cordis';
import { type RadarLocaleKey } from './locales.ts';
interface SlotRegistration {
    name: string;
    key?: string;
    id?: string;
    order?: number;
    label?: () => string;
    locale?: string;
    inject?: () => object;
}
interface SlotsFace {
    inject(key: string, factory: () => () => void): () => void;
    register(spec: SlotRegistration, component?: unknown): () => void;
}
declare module '@deepseek-ai/cordis' {
    interface Context {
        slots: SlotsFace;
    }
}
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        'dsh-skill-radar': RadarLocaleKey;
    }
}
export declare const inject: string[];
export declare function apply(ctx: ClientContext): void;
export {};
//# sourceMappingURL=index.d.ts.map