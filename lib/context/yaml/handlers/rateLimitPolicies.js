"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
async function parse(context) {
    const { rateLimitPolicies } = context.assets;
    if (!rateLimitPolicies)
        return { rateLimitPolicies: null };
    return { rateLimitPolicies };
}
async function dump(context) {
    const { rateLimitPolicies } = context.assets;
    if (!rateLimitPolicies)
        return { rateLimitPolicies: null };
    const removeKeysFromOutput = ['id', 'created_at', 'updated_at'];
    const cleaned = rateLimitPolicies.map((policy) => {
        const policyToWrite = { ...policy };
        removeKeysFromOutput.forEach((key) => {
            delete policyToWrite[key];
        });
        return policyToWrite;
    });
    return { rateLimitPolicies: cleaned };
}
const rateLimitPoliciesHandler = {
    parse,
    dump,
};
exports.default = rateLimitPoliciesHandler;
