"use strict";
/*
 * src/config.ts
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfig = getConfig;
exports.saveToken = saveToken;
exports.clearToken = clearToken;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const node_os_1 = require("node:os");
const CONFIG_DIR = (0, node_path_1.join)((0, node_os_1.homedir)(), '.config', 'inxdays');
const TOKEN_FILE = (0, node_path_1.join)(CONFIG_DIR, 'token');
const DEFAULT_API_URL = 'https://api.inxdays.com';
function getConfig() {
    const apiUrl = process.env.INXDAYS_API_URL || DEFAULT_API_URL;
    let token = process.env.INXDAYS_TOKEN;
    if (!token) {
        try {
            token = (0, node_fs_1.readFileSync)(TOKEN_FILE, 'utf8').trim();
        }
        catch {
            // no token file
        }
    }
    return { token: token || '', apiUrl };
}
function saveToken(token) {
    (0, node_fs_1.mkdirSync)(CONFIG_DIR, { recursive: true });
    (0, node_fs_1.writeFileSync)(TOKEN_FILE, token.trim(), { mode: 0o600 });
    console.log(`Token saved to ${TOKEN_FILE}`);
}
function clearToken() {
    try {
        (0, node_fs_1.writeFileSync)(TOKEN_FILE, '', { mode: 0o600 });
    }
    catch {
        // ignore
    }
}
