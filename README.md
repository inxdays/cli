# inxdays CLI

Terminal CLI for [inxdays.com](https://inxdays.com) — designed for AI agents and scripts.

## Build

```bash
cd cli && npm run build
```

## Install

```bash
npm install -g @inxdays/cli
```

Or via npx:

```bash
npx @inxdays/cli auth sk-xxxxx:yyyyy
```

## Quick Start

```bash
# 1. Auth with your API key (from app.inxdays.com → API tab)
inxdays auth sk-xxxxx:yyyyy

# 2. Create a reminder
inxdays create "Pay taxes" --date 2026-06-30

# 3. List reminders
inxdays list

# 4. Delete
inxdays delete abc123
```

## Commands

| Command | Description |
|---|---|
| `inxdays auth <token>` | Save API token to `~/.config/inxdays/token` |
| `inxdays list [--search q] [--limit N]` | List reminders |
| `inxdays create <title> --date <ISO> [--desc text] [--notify email,push,sms]` | Create reminder |
| `inxdays get <id>` | Get reminder by ID |
| `inxdays update <id> [--title t] [--date ISO] [--desc d]` | Update reminder |
| `inxdays delete <id>` | Delete reminder |
| `inxdays logout` | Clear saved token |

## Environment Variables

| Variable | Description |
|---|---|
| `INXDAYS_TOKEN` | API key (`clientid:secretKey`) — overrides saved token |
| `INXDAYS_API_URL` | API base URL — default: `https://api.inxdays.com` |

## AI Agent Example

```bash
export INXDAYS_TOKEN="sk-xxxxx:yyyyy"
inxdays create "Review Q3 budget" --date 2026-10-01 --desc "Annual budget review meeting"
```
