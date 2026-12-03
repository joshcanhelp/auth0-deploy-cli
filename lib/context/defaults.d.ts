import { AttackProtection } from '../tools/auth0/handlers/attackProtection';
import { Config } from '../types';
export declare function emailProviderDefaults(emailProvider: any, config?: Pick<Config, 'AUTH0_EXPORT_SECRETS'>): any;
export declare function phoneProviderDefaults(phoneProvider: any): any;
export declare function phoneTemplatesDefaults(phoneTemplate: any): any;
export declare function connectionDefaults(connection: any, config?: Pick<Config, 'AUTH0_EXPORT_SECRETS'>): any;
export declare function logStreamDefaults(logStreams: any, config?: Pick<Config, 'AUTH0_EXPORT_SECRETS'>): any;
export declare function eventStreamDefaults(eventStreams: any[], config?: Pick<Config, 'AUTH0_EXPORT_SECRETS'>): any[];
/**
 * Sorts primitive arrays (e.g. `shields`, `admin_notification_frequency`) within the
 * attackProtection subtree in place, so repeated exports produce deterministic output.
 * These are unordered, string-typed enum sets — ordering is cosmetic. Object arrays are
 * left as-is.
 */
export declare function sortAttackProtectionArrays(attackProtection: AttackProtection): AttackProtection;
export declare function attackProtectionDefaults(attackProtection: AttackProtection, config?: Pick<Config, 'AUTH0_EXPORT_SECRETS'>): AttackProtection;
