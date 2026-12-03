import { Management } from 'auth0';
import DefaultAPIHandler from './default';
import { Asset, Assets, CalculatedChanges } from '../../../types';
export type RateLimitPolicyConfiguration = Management.RateLimitPolicyConfiguration;
export type RateLimitPolicy = Management.RateLimitPolicy;
export declare const schema: {
    type: string;
    items: {
        type: string;
        properties: {
            resource: {
                type: string;
                enum: "oauth_authentication_api"[];
            };
            consumer: {
                type: string;
                enum: "client"[];
            };
            consumer_selector: {
                type: string;
            };
            configuration: {
                type: string;
                oneOf: ({
                    required: string[];
                    properties: {
                        action: {
                            type: string;
                            enum: string[];
                        };
                        limit?: undefined;
                        redirect_uri?: undefined;
                    };
                    additionalProperties: boolean;
                } | {
                    required: string[];
                    properties: {
                        action: {
                            type: string;
                            enum: string[];
                        };
                        limit: {
                            type: string;
                        };
                        redirect_uri?: undefined;
                    };
                    additionalProperties: boolean;
                } | {
                    required: string[];
                    properties: {
                        action: {
                            type: string;
                            enum: string[];
                        };
                        limit: {
                            type: string;
                        };
                        redirect_uri: {
                            type: string;
                        };
                    };
                    additionalProperties: boolean;
                })[];
            };
        };
        required: string[];
    };
};
export default class RateLimitPoliciesHandler extends DefaultAPIHandler {
    existing: RateLimitPolicy[] | null;
    constructor(config: DefaultAPIHandler);
    objString(policy: RateLimitPolicy): string;
    getType(): Promise<Asset | null>;
    processChanges(assets: Assets): Promise<void>;
    createRateLimitPolicy(policy: RateLimitPolicy): Promise<RateLimitPolicy>;
    createRateLimitPolicies(creates: CalculatedChanges['create']): Promise<void>;
    updateRateLimitPolicy(policy: RateLimitPolicy): Promise<void>;
    updateRateLimitPolicies(updates: CalculatedChanges['update']): Promise<void>;
    deleteRateLimitPolicy(policy: RateLimitPolicy): Promise<void>;
    deleteRateLimitPolicies(data: Asset[]): Promise<void>;
}
