"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const tools_1 = require("../../../tools");
const utils_1 = require("../../../utils");
function parse(context) {
    const rateLimitPoliciesDirectory = path_1.default.join(context.filePath, tools_1.constants.RATE_LIMIT_POLICIES_DIRECTORY);
    if (!(0, utils_1.existsMustBeDir)(rateLimitPoliciesDirectory))
        return { rateLimitPolicies: null }; // Skip
    const foundFiles = (0, utils_1.getFiles)(rateLimitPoliciesDirectory, ['.json']);
    const rateLimitPolicies = foundFiles
        .map((f) => (0, utils_1.loadJSON)(f, {
        mappings: context.mappings,
        disableKeywordReplacement: context.disableKeywordReplacement,
    }))
        .filter((p) => Object.keys(p).length > 0);
    return { rateLimitPolicies };
}
async function dump(context) {
    const { rateLimitPolicies } = context.assets;
    if (!rateLimitPolicies)
        return; // Skip, nothing to dump
    const rateLimitPoliciesDirectory = path_1.default.join(context.filePath, tools_1.constants.RATE_LIMIT_POLICIES_DIRECTORY);
    fs_extra_1.default.ensureDirSync(rateLimitPoliciesDirectory);
    const removeKeysFromOutput = ['id', 'created_at', 'updated_at'];
    const expectedFiles = new Set();
    rateLimitPolicies.forEach((policy) => {
        const policyToWrite = { ...policy };
        removeKeysFromOutput.forEach((key) => {
            delete policyToWrite[key];
        });
        const fileName = (0, utils_1.sanitize)(policy.consumer_selector);
        const filePath = path_1.default.join(rateLimitPoliciesDirectory, `${fileName}.json`);
        expectedFiles.add(`${fileName}.json`);
        (0, utils_1.dumpJSON)(filePath, policyToWrite);
    });
    // Remove files for policies that no longer exist in the tenant
    for (const existing of fs_extra_1.default.readdirSync(rateLimitPoliciesDirectory)) {
        const fullPath = path_1.default.join(rateLimitPoliciesDirectory, existing);
        if (fs_extra_1.default.statSync(fullPath).isFile() && !expectedFiles.has(existing)) {
            fs_extra_1.default.removeSync(fullPath);
        }
    }
}
const rateLimitPoliciesHandler = {
    parse,
    dump,
};
exports.default = rateLimitPoliciesHandler;
