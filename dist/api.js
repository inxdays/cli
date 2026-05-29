"use strict";
/*
 * src/api.ts
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.listReminders = listReminders;
exports.createReminder = createReminder;
exports.getReminder = getReminder;
exports.updateReminder = updateReminder;
exports.deleteReminder = deleteReminder;
const config_1 = require("./config");
async function request(method, path, body) {
    const cfg = (0, config_1.getConfig)();
    if (!cfg.token) {
        console.error('Error: No API token. Run: inxdays auth <token>');
        process.exit(1);
    }
    const url = `${cfg.apiUrl}${path}`;
    const headers = {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
    };
    const res = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({})));
    if (!res.ok) {
        console.error(`Error (${res.status}): ${data.error || res.statusText}`);
        process.exit(1);
    }
    return data;
}
async function listReminders(page = 1, limit = 20, search = '') {
    const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        search,
    });
    return request('GET', `/reminder?${params}`);
}
async function createReminder(input) {
    return request('POST', '/reminder', input);
}
async function getReminder(id) {
    return request('GET', `/reminder/${id}`);
}
async function updateReminder(id, input) {
    return request('PUT', `/reminder/${id}`, input);
}
async function deleteReminder(id) {
    return request('DELETE', `/reminder/${id}`);
}
