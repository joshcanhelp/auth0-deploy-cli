"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const default_1 = require("./default");
const client_1 = require("../client");
const logger_1 = __importDefault(require("../../../logger"));
exports.schema = {
    type: 'array',
    items: { type: 'object' },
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
class ClientAuthCredentialsPreHandler {
    client;
    config;
    // Same type as ClientAuthCredentialsHandler so AUTH0_EXCLUDED / AUTH0_INCLUDED_ONLY
    // applies to both handlers together without needing a separate AssetTypes entry.
    type = 'clientAuthCredentials';
    existing = null;
    constructor({ client, config }) {
        this.client = client;
        this.config = config;
    }
    async getType() {
        return null;
    }
    async load() {
        return { [this.type]: null };
    }
    async validate() {
        return null;
    }
    // Deploy-only pre-pass handler with no dry-run representation. Return empty changes so the
    // dry-run loop (which calls dryRunChanges on every registered handler) does not crash.
    async dryRunChanges(_assets) {
        return { del: [], create: [], conflicts: [], update: [] };
    }
    async processChanges(assets) {
        const { clients } = assets;
        if (!clients)
            return;
        const allowDelete = this.config('AUTH0_ALLOW_DELETE') === true || this.config('AUTH0_ALLOW_DELETE') === 'true';
        // When allowDelete is false no deletion will happen — skip entirely to avoid
        // unnecessary GET /credentials calls for every client.
        if (!allowDelete)
            return;
        // Only act on clients where client_authentication_methods is absent from config.
        // Absent = intentional full deletion. Clients with the field present (including partial
        // deletion) are fully handled by ClientAuthCredentialsHandler at order 70.
        const deletionCandidates = clients.filter((c) => c.client_authentication_methods === undefined);
        if (deletionCandidates.length === 0)
            return;
        // In directory mode client_id is stripped. Resolve names once for all candidates.
        const needsNameResolution = deletionCandidates.some((c) => !c.client_id);
        let clientIdByName = new Map();
        if (needsNameResolution) {
            const existingClients = await (0, client_1.paginate)(this.client.clients.list, {
                paginate: true,
                is_global: false,
            });
            clientIdByName = new Map(existingClients.map((c) => [c.name, c.client_id]));
        }
        for (const client of deletionCandidates) {
            const clientId = client.client_id || (client.name && clientIdByName.get(client.name));
            if (!clientId)
                continue;
            const clientName = client.name || clientId;
            let existing = [];
            try {
                existing = (await this.client.clients.credentials.list(clientId));
            }
            catch (err) {
                logger_1.default.warn(`clientAuthCredentials: failed to list credentials for client "${clientName}": ${err}`);
                continue;
            }
            if (existing.length === 0)
                continue;
            // De-reference credentials from client_authentication_methods before deleting them —
            // Auth0 rejects deleting a credential that is still referenced.
            try {
                await this.client.clients.update(clientId, {
                    client_authentication_methods: null,
                    token_endpoint_auth_method: client.token_endpoint_auth_method || 'client_secret_post',
                });
            }
            catch (err) {
                logger_1.default.warn(`clientAuthCredentials: failed to clear client_authentication_methods on client "${clientName}": ${err}`);
                continue;
            }
            for (const cred of existing) {
                try {
                    await this.client.clients.credentials.delete(clientId, cred.id);
                    logger_1.default.info(`clientAuthCredentials: deleted credential "${cred.name}" on client "${clientName}"`);
                }
                catch (err) {
                    logger_1.default.warn(`clientAuthCredentials: failed to delete credential "${cred.name}" on client "${clientName}": ${err}`);
                }
            }
        }
    }
}
exports.default = ClientAuthCredentialsPreHandler;
__decorate([
    (0, default_1.order)('40')
], ClientAuthCredentialsPreHandler.prototype, "processChanges", null);
