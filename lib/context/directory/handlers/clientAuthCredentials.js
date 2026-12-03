"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function parse(_context) {
    return { clientAuthCredentials: null };
}
async function dump(_context) {
    // Credentials are embedded inside each client's JSON file — nothing to dump separately.
}
const clientAuthCredentialsHandler = {
    parse,
    dump,
};
exports.default = clientAuthCredentialsHandler;
