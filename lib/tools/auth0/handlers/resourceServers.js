"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = exports.excludeSchema = void 0;
const auth0_1 = require("auth0");
const constants_1 = __importDefault(require("../../constants"));
const default_1 = __importDefault(require("./default"));
const client_1 = require("../client");
const logger_1 = __importDefault(require("../../../logger"));
exports.excludeSchema = {
    type: 'array',
    items: { type: 'string' },
};
exports.schema = {
    type: 'array',
    items: {
        type: 'object',
        properties: {
            name: { type: 'string' },
            identifier: { type: 'string' },
            scopes: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        name: { type: 'string' },
                        description: { type: 'string' },
                    },
                },
            },
            allow_online_access: { type: 'boolean' },
            allow_online_access_with_ephemeral_sessions: { type: 'boolean' },
            enforce_policies: { type: 'boolean' },
            token_dialect: { type: 'string' },
            proof_of_possession: {
                type: 'object',
                properties: {
                    mechanism: {
                        type: 'string',
                        enum: Object.values(auth0_1.Management.ResourceServerProofOfPossessionMechanismEnum),
                    },
                    required: { type: 'boolean' },
                    required_for: {
                        type: 'string',
                        enum: Object.values(auth0_1.Management.ResourceServerProofOfPossessionRequiredForEnum),
                    },
                },
                required: ['mechanism', 'required'],
            },
            subject_type_authorization: {
                type: 'object',
                properties: {
                    user: {
                        type: 'object',
                        description: 'Access Permissions for user-initiated flows',
                        properties: {
                            policy: {
                                type: 'string',
                                enum: Object.values(auth0_1.Management.ResourceServerSubjectTypeAuthorizationUserPolicyEnum),
                            },
                        },
                    },
                    client: {
                        type: 'object',
                        description: 'Access Permissions for client-initiated flows',
                        properties: {
                            policy: {
                                type: 'string',
                                enum: Object.values(auth0_1.Management.ResourceServerSubjectTypeAuthorizationClientPolicyEnum),
                            },
                        },
                    },
                },
                additionalProperties: false,
            },
            client_id: {
                type: 'string',
                description: 'The client ID of the client that this resource server is linked to (readonly)',
                readOnly: true,
            },
        },
        required: ['name', 'identifier'],
    },
};
class ResourceServersHandler extends default_1.default {
    constructor(options) {
        super({
            ...options,
            type: 'resourceServers',
            identifiers: ['id', 'identifier'],
            stripCreateFields: ['client_id', 'is_system'],
            stripUpdateFields: ['identifier', 'client_id'],
            functions: {
                update: (id, data) => this.updateResourceServer(id, data),
            },
        });
    }
    objString(resourceServer) {
        return super.objString({ name: resourceServer.name, identifier: resourceServer.identifier });
    }
    async getType() {
        if (this.existing)
            return this.existing;
        const resourceServers = await (0, client_1.paginate)(this.client.resourceServers.list, {
            paginate: true,
        });
        // Sanitize resource servers fields
        const sanitizeResourceServersFields = (rs) => rs.map((resourceServer) => {
            // For system resource servers like Auth0 My Account API and Auth0 Management API,
            // only allow certain fields to be updated
            if (resourceServer.is_system === true ||
                resourceServer.name === constants_1.default.RESOURCE_SERVERS_MANAGEMENT_API_NAME) {
                const allowedKeys = [
                    'token_lifetime',
                    'proof_of_possession',
                    'skip_consent_for_verifiable_first_party_clients',
                    'name',
                    'identifier',
                    'id',
                    'is_system',
                    'authorization_policy',
                ];
                const sanitized = {};
                allowedKeys.forEach((key) => {
                    if (key in resourceServer) {
                        sanitized[key] = resourceServer[key];
                    }
                });
                return sanitized;
            }
            return resourceServer;
        });
        this.existing = sanitizeResourceServersFields(resourceServers);
        return this.existing;
    }
    async validate(assets) {
        const { resourceServers } = assets;
        // Do nothing if not set
        if (!resourceServers)
            return;
        await super.validate(assets);
    }
    async processChanges(assets) {
        const { resourceServers } = assets;
        // Do nothing if not set
        if (!resourceServers)
            return;
        const excluded = (assets.exclude && assets.exclude.resourceServers) || [];
        const filterResourceServer = (items) => items.filter((r) => !excluded.includes(r.name));
        // Hard guardrail: the built-in Management API resource server can only ever be updated.
        // It always exists on the tenant and can't be created or deleted via the API, so silently
        // drop it from those buckets instead of letting a delete/create call fail against Auth0.
        const isManagementAPI = (r) => r.name === constants_1.default.RESOURCE_SERVERS_MANAGEMENT_API_NAME;
        const dropManagementAPI = (items, action) => {
            const [blocked, allowed] = [
                items.filter(isManagementAPI),
                items.filter((r) => !isManagementAPI(r)),
            ];
            blocked.forEach(() => logger_1.default.warn(`Skipping ${action === 'deleted' ? 'deletion' : 'creation'} of '${constants_1.default.RESOURCE_SERVERS_MANAGEMENT_API_NAME}'. This is a built-in resource server and cannot be ${action} via the Management API.`));
            return allowed;
        };
        const { del, update, create, conflicts } = await this.calcChanges(assets);
        const changes = {
            del: filterResourceServer(dropManagementAPI(del, 'deleted')),
            update: filterResourceServer(update),
            create: filterResourceServer(dropManagementAPI(create, 'created')),
            conflicts: filterResourceServer(conflicts),
        };
        await super.processChanges(assets, {
            ...changes,
        });
    }
    async updateResourceServer(id, update) {
        // `is_system` itself is read-only and must never be sent back to the API.
        const { is_system, ...rest } = update;
        // Auth0 Management API and Auth0 My Account API only accept a small allowlist of
        // fields - name cannot be modified for either.
        if (update.name === 'Auth0 My Account API' ||
            update.name === constants_1.default.RESOURCE_SERVERS_MANAGEMENT_API_NAME) {
            const updateFields = {
                token_lifetime: update.token_lifetime,
                proof_of_possession: update.proof_of_possession,
                skip_consent_for_verifiable_first_party_clients: update.skip_consent_for_verifiable_first_party_clients,
                subject_type_authorization: update.subject_type_authorization,
                authorization_policy: update.authorization_policy,
            };
            return this.client.resourceServers.update(id, updateFields);
        }
        // Other system resource servers (is_system: true) can't have their name changed either.
        // Add more field exclusions here as additional unsupported fields are discovered.
        if (is_system === true) {
            const { name, ...withoutName } = rest;
            return this.client.resourceServers.update(id, withoutName);
        }
        return this.client.resourceServers.update(id, rest);
    }
}
exports.default = ResourceServersHandler;
