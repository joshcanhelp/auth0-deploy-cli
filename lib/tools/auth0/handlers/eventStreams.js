"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const default_1 = __importStar(require("./default"));
const client_1 = require("../client");
const logger_1 = __importDefault(require("../../../logger"));
exports.schema = {
    type: 'array',
    items: {
        type: 'object',
        properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            status: { type: 'string', enum: ['enabled', 'disabled'] },
            subscriptions: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        event_type: { type: 'string' },
                    },
                },
            },
            destination: {
                type: 'object',
                properties: {
                    type: { type: 'string', enum: ['webhook', 'eventbridge', 'action'] },
                    configuration: { type: 'object' },
                },
                required: ['type', 'configuration'],
            },
        },
        required: ['name', 'destination'],
    },
};
class EventStreamsHandler extends default_1.default {
    actions = null;
    constructor(config) {
        super({
            ...config,
            type: 'eventStreams',
            identifiers: ['id', 'name'],
            // aws_partner_event_source is auto-populated by AWS after creation; sending it on create fails
            stripCreateFields: [
                'destination.configuration.aws_partner_event_source',
                'created_at',
                'updated_at',
            ],
            stripUpdateFields: ['created_at', 'updated_at'],
        });
    }
    objString(item) {
        return super.objString(item.name);
    }
    async getActions() {
        if (this.actions)
            return this.actions;
        this.actions = await (0, client_1.paginate)(this.client.actions.list, { paginate: true });
        return this.actions;
    }
    async getType() {
        if (this.existing) {
            return this.existing;
        }
        const eventStreams = [];
        let page = await this.client.eventStreams.list();
        eventStreams.push(...page.data);
        while (page.hasNextPage()) {
            page = await page.getNextPage();
            eventStreams.push(...page.data);
        }
        // For action-destination streams, replace action_id with the action name for export
        const actions = await this.getActions();
        this.existing = eventStreams.map((stream) => {
            if (stream.destination?.type === 'action' && stream.destination.configuration?.action_id) {
                const action = actions.find((a) => a.id === stream.destination.configuration.action_id);
                if (action) {
                    return {
                        ...stream,
                        destination: {
                            ...stream.destination,
                            configuration: {
                                ...stream.destination.configuration,
                                action_id: action.name,
                            },
                        },
                    };
                }
            }
            return stream;
        });
        return this.existing;
    }
    resolveActionId(stream) {
        if (stream.destination?.type !== 'action' || !stream.destination.configuration?.action_id) {
            return stream;
        }
        const name = stream.destination.configuration.action_id;
        const action = (this.actions ?? []).find((a) => a.name === name);
        if (!action) {
            throw new Error(`Event stream "${stream.name}" references action "${name}" which was not found`);
        }
        return {
            ...stream,
            destination: {
                ...stream.destination,
                configuration: {
                    ...stream.destination.configuration,
                    action_id: action.id,
                },
            },
        };
    }
    async processChanges(assets) {
        const { eventStreams } = assets;
        if (!eventStreams)
            return;
        if (!this.actions) {
            this.actions = await this.getActions();
        }
        const changes = await this.calcChanges(assets).then((changesResponse) => ({
            ...changesResponse,
            create: changesResponse.create.map((stream) => this.resolveActionId(stream)),
            update: changesResponse.update.map((stream) => {
                const resolved = this.resolveActionId(stream);
                // A destination's type cannot be changed once an event stream is created. The API
                // rejects the destination on PATCH for eventbridge and action streams, so strip it
                // from the update payload and only apply the other mutable fields.
                if (resolved.destination?.type === 'eventbridge' ||
                    resolved.destination?.type === 'action') {
                    logger_1.default.info(`Skipping destination update for event stream "${resolved.name}": ${resolved.destination.type} destinations cannot be changed after creation.`);
                    const { destination: _dest, ...rest } = resolved;
                    return rest;
                }
                return resolved;
            }),
        }));
        await super.processChanges(assets, changes);
    }
}
exports.default = EventStreamsHandler;
__decorate([
    (0, default_1.order)('75')
], EventStreamsHandler.prototype, "processChanges", null);
