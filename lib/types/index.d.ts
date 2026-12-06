import type { Context, Volatile } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
export declare const name = "skill-radar";
export declare const inject: string[];
export interface Config {
    enabled: Volatile<boolean>;
    autoCheckIntervalMinutes: Volatile<number>;
    showUpdateBanner: Volatile<boolean>;
}
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    autoCheckIntervalMinutes: z<number, number, "volatile-defined">;
    showUpdateBanner: z<boolean, boolean, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    autoCheckIntervalMinutes: z<number, number, "volatile-defined">;
    showUpdateBanner: z<boolean, boolean, "volatile-defined">;
}>>, "plain">;
export declare function apply(ctx: Context, config: Config): void;
//# sourceMappingURL=index.d.ts.map