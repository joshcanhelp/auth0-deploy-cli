import { Management } from 'auth0';
import DefaultAPIHandler from './default';
import { Asset, Assets } from '../../../types';
import { Action } from './actions';
export declare const schema: {
    type: string;
    items: {
        type: string;
        properties: {
            id: {
                type: string;
            };
            name: {
                type: string;
            };
            status: {
                type: string;
                enum: string[];
            };
            subscriptions: {
                type: string;
                items: {
                    type: string;
                    properties: {
                        event_type: {
                            type: string;
                        };
                    };
                };
            };
            destination: {
                type: string;
                properties: {
                    type: {
                        type: string;
                        enum: string[];
                    };
                    configuration: {
                        type: string;
                    };
                };
                required: string[];
            };
        };
        required: string[];
    };
};
export type EventStream = Management.EventStreamResponseContent;
export default class EventStreamsHandler extends DefaultAPIHandler {
    existing: Asset[] | null;
    private actions;
    constructor(config: DefaultAPIHandler);
    objString(item: Asset): string;
    getActions(): Promise<Action[]>;
    getType(): Promise<Asset[]>;
    private resolveActionId;
    processChanges(assets: Assets): Promise<void>;
}
