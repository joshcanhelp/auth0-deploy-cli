import { Assets, Auth0APIClient, CalculatedChanges } from '../../../types';
import { ConfigFunction } from '../../../configFactory';
export declare const schema: {
    type: string;
    items: {
        type: string;
    };
};
export default class ClientAuthCredentialsHandler {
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
    private inferCredentialType;
    private inferMethodFromType;
}
