# Slack Claude Bot — Setup Guide

## What you need (all free)
- A Slack workspace where you're an admin
- An Anthropic API key → https://console.anthropic.com
- A GitHub account (to deploy to Railway)
- A Railway account → https://railway.app (free tier works)

---

## Step 1 — Create the Slack App

1. Go to https://api.slack.com/apps → click **Create New App**
2. Choose **From scratch**
3. Name it anything (e.g. "Claude Bot") and pick your workspace

### Enable Socket Mode
4. Left sidebar → **Socket Mode** → toggle ON
5. It will ask you to generate an **App-Level Token**
   - Name it anything, add scope `connections:write`
   - Copy the token that starts with `xapp-` → this is your **SLACK_APP_TOKEN**

### Add Bot Permissions
6. Left sidebar → **OAuth & Permissions** → scroll to **Bot Token Scopes**
7. Add these scopes:
   - `app_mentions:read`
   - `chat:write`
   - `im:history`
   - `im:read`
   - `im:write`
   - `channels:history`  ← only if you want it in public channels

### Subscribe to Events
8. Left sidebar → **Event Subscriptions** → toggle ON
9. Under **Subscribe to bot events**, add:
   - `app_mention`
   - `message.im`

### Install the App
10. Left sidebar → **Install App** → click **Install to Workspace**
11. Copy the **Bot User OAuth Token** (starts with `xoxb-`) → **SLACK_BOT_TOKEN**

### Get the Signing Secret
12. Left sidebar → **Basic Information** → scroll to **App Credentials**
13. Copy **Signing Secret** → **SLACK_SIGNING_SECRET**

---

## Step 2 — Get your Anthropic API Key

1. Go to https://console.anthropic.com
2. Click **API Keys** → **Create Key**
3. Copy it → **ANTHROPIC_API_KEY**

---

## Step 3 — Deploy to Railway (easiest free hosting)

1. Push this folder to a new GitHub repo
   ```
   git init
   git add .
   git commit -m "init"
   gh repo create slack-claude-bot --public --push
   ```
   (or use the GitHub Desktop app)

2. Go to https://railway.app → **New Project** → **Deploy from GitHub repo**
3. Pick your repo

4. Click **Variables** tab in Railway → add all four:
   ```
   SLACK_BOT_TOKEN      = xoxb-...
   SLACK_SIGNING_SECRET = ...
   SLACK_APP_TOKEN      = xapp-...
   ANTHROPIC_API_KEY    = sk-ant-...
   ```

5. Railway auto-deploys. Watch the logs — you should see:
   `⚡ Slack bot is running!`

---

## Step 4 — Test it

- Open Slack → find your bot under **Apps** in the sidebar → send it a DM
- Or in any channel: type `@Claude Bot hello!`

The bot replies in-thread and remembers context for up to 20 turns.

---

## Local testing (optional, before Railway)

```bash
npm install
cp .env.example .env
# Fill in .env with your keys
node index.js
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Bot doesn't respond to DMs | Make sure `message.im` event is added and app is reinstalled |
| `missing_scope` error | Add the missing scope in OAuth & Permissions, then reinstall |
| Railway deploy fails | Check the Logs tab — usually a missing env variable |
| Bot responds twice | You have two instances running; stop one |
