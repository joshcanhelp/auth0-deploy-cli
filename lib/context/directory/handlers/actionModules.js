"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const tools_1 = require("../../../tools");
const utils_1 = require("../../../utils");
const logger_1 = __importDefault(require("../../../logger"));
function parse(context) {
    const modulesFolder = path_1.default.join(context.filePath, tools_1.constants.ACTION_MODULES_DIRECTORY);
    if (!(0, utils_1.existsMustBeDir)(modulesFolder))
        return { actionModules: null };
    const files = (0, utils_1.getFiles)(modulesFolder, ['.json']);
    const actionModules = files.map((file) => {
        const module = {
            ...(0, utils_1.loadJSON)(file, {
                mappings: context.mappings,
                disableKeywordReplacement: context.disableKeywordReplacement,
            }),
        };
        if (module.code) {
            const normalizedCode = module.code.replace(/\\/g, '/');
            const configRoot = path_1.default.resolve(context.filePath);
            const resolvedPath = path_1.default.resolve(context.filePath, normalizedCode);
            if (!resolvedPath.startsWith(configRoot + path_1.default.sep)) {
                logger_1.default.warn(`Path "${module.code}" resolves to "${resolvedPath}" which is outside the config directory "${configRoot}". ` +
                    `This will be blocked as an error in the next major release. ` +
                    `Move the file inside your config directory.`);
            }
            module.code = (0, tools_1.loadFileAndReplaceKeywords)(resolvedPath, {
                mappings: context.mappings,
                disableKeywordReplacement: context.disableKeywordReplacement,
            });
        }
        return module;
    });
    return { actionModules };
}
function mapSecrets(secrets) {
    if (typeof secrets === 'string') {
        return secrets;
    }
    if (secrets && secrets.length > 0) {
        return secrets.map((secret) => ({ name: secret.name, value: secret.value }));
    }
    return [];
}
function mapModuleCode(filePath, module) {
    const { code } = module;
    if (!code) {
        return '';
    }
    const moduleName = (0, utils_1.sanitize)(module.name);
    const moduleFolder = path_1.default.join(filePath, tools_1.constants.ACTION_MODULES_DIRECTORY, `${moduleName}`);
    fs_extra_1.default.ensureDirSync(moduleFolder);
    const codeFile = path_1.default.join(moduleFolder, 'code.js');
    logger_1.default.info(`Writing ${codeFile}`);
    fs_extra_1.default.writeFileSync(codeFile, code);
    return `./${tools_1.constants.ACTION_MODULES_DIRECTORY}/${moduleName}/code.js`;
}
function mapToActionModule(filePath, module, includeIdentifiers) {
    return {
        ...(includeIdentifiers && module.id ? { id: module.id } : {}),
        name: module.name,
        code: mapModuleCode(filePath, module),
        dependencies: module.dependencies,
        secrets: mapSecrets(module.secrets),
        actions_using_module_total: module.actions_using_module_total,
        all_changes_published: module.all_changes_published,
        latest_version_number: module.latest_version_number,
    };
}
async function dump(context) {
    const { actionModules } = context.assets;
    if (!actionModules)
        return;
    // Create action modules folder
    const modulesFolder = path_1.default.join(context.filePath, tools_1.constants.ACTION_MODULES_DIRECTORY);
    fs_extra_1.default.ensureDirSync(modulesFolder);
    const includeIdentifiers = Boolean(context.config.AUTH0_EXPORT_IDENTIFIERS);
    actionModules.forEach((module) => {
        const name = (0, utils_1.sanitize)(module.name);
        const moduleFile = path_1.default.join(modulesFolder, `${name}.json`);
        (0, utils_1.dumpJSON)(moduleFile, mapToActionModule(context.filePath, module, includeIdentifiers));
    });
}
const actionModulesHandler = {
    parse,
    dump,
};
exports.default = actionModulesHandler;
