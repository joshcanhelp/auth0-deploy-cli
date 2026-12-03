import { Assets, Auth0APIClient, CalculatedChanges } from '../../../types';
import { ConfigFunction } from '../../../configFactory';
export declare const schema: {
    type: string;
    items: {
        type: string;
    };
};
/**
 * Handles full credential deletion BEFORE clients.ts (order 50) patches the client.
 *
 * Auth0 rejects a client PATCH containing token_endpoint_auth_method while that client still
 * has active credentials. By running at order 40, this handler clears credentials (and
 * client_authentication_methods) for any client where the field is absent from config, so
 * that clients.ts can safely include token_endpoint_auth_method in its PATCH.
 *
 * Partial deletion (some credentials removed, others kept) is handled by
 * ClientAuthCredentialsHandler at order 70, because those clients still have
 * client_authentication_methods present in config and clients.ts strips token_endpoint_auth_method
 * for them anyway.
 */
export default class ClientAuthCredentialsPreHandler {
    client: Auth0APIClient;
    config: ConfigFunction;
    type: string;
    existing: null;
    constructor({ client, config }: {
        client: Auth0APIClient;
        config: ConfigFunction;
    });
    getType(): Promise<null>;
    load(): Promise<{
        [x: string]: null;
    }>;
    validate(): Promise<null>;
    dryRunChanges(_assets: Assets): Promise<CalculatedChanges>;
    processChanges(assets: Assets): Promise<void>;
}
