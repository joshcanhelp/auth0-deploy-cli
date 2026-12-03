"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const tools_1 = require("../../../tools");
const utils_1 = require("../../../utils");
const defaults_1 = require("../../defaults");
function parse(context) {
    const eventStreamsDirectory = path_1.default.join(context.filePath, tools_1.constants.EVENT_STREAMS_DIRECTORY);
    if (!(0, utils_1.existsMustBeDir)(eventStreamsDirectory))
        return { eventStreams: null };
    const foundFiles = (0, utils_1.getFiles)(eventStreamsDirectory, ['.json']);
    const eventStreams = foundFiles
        .map((f) => (0, utils_1.loadJSON)(f, {
        mappings: context.mappings,
        disableKeywordReplacement: context.disableKeywordReplacement,
    }))
        .filter((p) => Object.keys(p).length > 0);
    return {
        eventStreams,
    };
}
async function dump(context) {
    const { eventStreams } = context.assets;
    if (!eventStreams)
        return;
    const eventStreamsDirectory = path_1.default.join(context.filePath, tools_1.constants.EVENT_STREAMS_DIRECTORY);
    fs_extra_1.default.ensureDirSync(eventStreamsDirectory);
    const maskedEventStreams = (0, defaults_1.eventStreamDefaults)(eventStreams, context.config);
    const expectedFiles = new Set();
    maskedEventStreams.forEach((eventStream) => {
        const fileName = `${(0, utils_1.sanitize)(eventStream.name)}.json`;
        const streamFile = path_1.default.join(eventStreamsDirectory, fileName);
        (0, utils_1.dumpJSON)(streamFile, eventStream);
        expectedFiles.add(fileName);
    });
    // Remove files for event streams no longer present in the tenant
    for (const existing of fs_extra_1.default.readdirSync(eventStreamsDirectory)) {
        const fullPath = path_1.default.join(eventStreamsDirectory, existing);
        if (fs_extra_1.default.statSync(fullPath).isFile() && !expectedFiles.has(existing)) {
            fs_extra_1.default.removeSync(fullPath);
        }
    }
}
const eventStreamsHandler = {
    parse,
    dump,
};
exports.default = eventStreamsHandler;
