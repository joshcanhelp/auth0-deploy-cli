"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const defaults_1 = require("../../defaults");
async function parse(context) {
    const { eventStreams } = context.assets;
    if (!eventStreams)
        return { eventStreams: null };
    return {
        eventStreams,
    };
}
async function dump(context) {
    const { eventStreams } = context.assets;
    if (!eventStreams)
        return { eventStreams: null };
    return {
        eventStreams: (0, defaults_1.eventStreamDefaults)(eventStreams, context.config),
    };
}
const eventStreamsHandler = {
    parse,
    dump,
};
exports.default = eventStreamsHandler;
