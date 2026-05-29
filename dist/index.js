#!/usr/bin/env node
"use strict";
/*
 * src/index.ts
 *
 * inxdays CLI — frictionless reminders for AI agents
 */
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("./config");
const api_1 = require("./api");
/* ── helpers ── */
function printReminder(r) {
    console.log(`${r.id}\t${r.title}`);
    if (r.description)
        console.log(`    ${r.description}`);
    console.log(`    📅 ${new Date(r.eventDate).toLocaleDateString()} | next: ${r.nextReminderAt ? new Date(r.nextReminderAt).toLocaleDateString() : '—'}`);
}
function printUsage() {
    console.log(`
inxdays — CLI for inxdays.com

Usage:
  inxdays auth <token>                    Set API token (from app.inxdays.com → API tab)
  inxdays list [--search <q>] [--limit N] List reminders
  inxdays create <title> --date <ISO> [--desc <text>] [--notify email,push,sms]
  inxdays get <id>                        Get reminder by ID
  inxdays update <id> [--title <t>] [--date <ISO>] [--desc <d>]
  inxdays delete <id>                     Delete reminder
  inxdays logout                          Clear saved token

Environment:
  INXDAYS_TOKEN   API key (clientid:secretKey)
  INXDAYS_API_URL API base URL (default: https://api.inxdays.com)

Examples:
  inxdays auth sk-xxxxx:yyyyy
  inxdays create "Pay taxes" --date 2026-06-30
  inxdays create "Renew domain" --date 2026-07-15 --desc "inxdays.com expires"
  inxdays list --search tax
  inxdays get abc123
  inxdays update abc123 --title "Pay taxes (urgent)"
  inxdays delete abc123
`);
}
function parseArgs() {
    const args = process.argv.slice(2);
    const flags = {};
    let i = 0;
    while (i < args.length) {
        if (args[i].startsWith('--')) {
            flags[args[i].slice(2)] = args[i + 1] || '';
            i += 2;
        }
        else {
            i++;
        }
    }
    return flags;
}
/* ── commands ── */
async function main() {
    const args = process.argv.slice(2);
    const command = args[0];
    const flags = parseArgs();
    switch (command) {
        case null:
        case '--help':
        case '-h':
        case 'help':
            printUsage();
            break;
        case 'auth':
            if (!args[1]) {
                console.error('Usage: inxdays auth <clientid:secretKey>');
                process.exit(1);
            }
            (0, config_1.saveToken)(args[1]);
            break;
        case 'logout':
            (0, config_1.clearToken)();
            console.log('Token cleared.');
            break;
        case 'list': {
            const result = await (0, api_1.listReminders)(parseInt(flags.page || '1', 10), parseInt(flags.limit || '20', 10), flags.search || '');
            console.log(`${result.total} reminders (${result.activeCount} active)\n`);
            for (const r of result.reminders) {
                printReminder(r);
                console.log();
            }
            break;
        }
        case 'create': {
            const title = args[1];
            const date = flags.date;
            if (!title) {
                console.error('Usage: inxdays create <title> --date <ISO_DATE>');
                process.exit(1);
            }
            if (!date) {
                console.error('Error: --date is required (ISO 8601, e.g. 2026-06-30T00:00:00Z)');
                process.exit(1);
            }
            const r = await (0, api_1.createReminder)({
                title,
                description: flags.desc || undefined,
                eventDate: date,
                notificationTypes: flags.notify ? flags.notify.split(',') : undefined,
            });
            console.log(`Created: ${r.title} (${r.id})`);
            console.log(`  Event: ${new Date(r.eventDate).toLocaleDateString()}`);
            console.log(`  Next reminder: ${r.nextReminderAt ? new Date(r.nextReminderAt).toLocaleDateString() : '—'}`);
            break;
        }
        case 'get': {
            const id = args[1];
            if (!id) {
                console.error('Usage: inxdays get <id>');
                process.exit(1);
            }
            const r = await (0, api_1.getReminder)(id);
            printReminder(r);
            break;
        }
        case 'update': {
            const id = args[1];
            if (!id) {
                console.error('Usage: inxdays update <id> [--title X] [--date X] [--desc X]');
                process.exit(1);
            }
            const input = {};
            if (flags.title !== undefined)
                input.title = flags.title;
            if (flags.date !== undefined)
                input.eventDate = flags.date;
            if (flags.desc !== undefined)
                input.description = flags.desc;
            const r = await (0, api_1.updateReminder)(id, input);
            console.log(`Updated: ${r.title} (${r.id})`);
            break;
        }
        case 'delete': {
            const id = args[1];
            if (!id) {
                console.error('Usage: inxdays delete <id>');
                process.exit(1);
            }
            await (0, api_1.deleteReminder)(id);
            console.log(`Deleted: ${id}`);
            break;
        }
        default:
            console.error(`Unknown command: ${command}`);
            printUsage();
            process.exit(1);
    }
}
main().catch((err) => {
    console.error(typeof err === 'object' && err && 'message' in err ? err.message : err);
    process.exit(1);
});
