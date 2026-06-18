const { App } = require("@slack/bolt");
const Anthropic = require("@anthropic-ai/sdk");

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Store conversation history per channel/thread
const conversationHistory = new Map();

async function getClaudeReply(messages) {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system:
      "You are a helpful assistant inside a Slack workspace. Be concise and friendly. Use plain text — no markdown headers, no bullet asterisks. Keep replies short unless detail is genuinely needed.",
    messages,
  });
  return response.content[0].text;
}

// Reply to direct messages
app.message(async ({ message, say }) => {
  // Ignore bot messages and message subtypes (edits, deletes etc.)
  if (message.bot_id || message.subtype) return;

  const threadKey = message.thread_ts || message.ts;
  const historyKey = `${message.channel}-${threadKey}`;

  // Build / extend history
  if (!conversationHistory.has(historyKey)) {
    conversationHistory.set(historyKey, []);
  }
  const history = conversationHistory.get(historyKey);
  history.push({ role: "user", content: message.text });

  // Keep last 20 turns to avoid token bloat
  if (history.length > 20) history.splice(0, history.length - 20);

  try {
    const reply = await getClaudeReply(history);
    history.push({ role: "assistant", content: reply });

    await say({
      text: reply,
      thread_ts: message.thread_ts || message.ts,
    });
  } catch (err) {
    console.error("Claude error:", err.message);
    await say({
      text: "Sorry, something went wrong. Try again in a moment.",
      thread_ts: message.thread_ts || message.ts,
    });
  }
});

// Reply when the bot is @mentioned in a channel
app.event("app_mention", async ({ event, say }) => {
  // Strip the mention tag from the text
  const userText = event.text.replace(/<@[A-Z0-9]+>/g, "").trim();
  if (!userText) {
    await say({ text: "Hey! Ask me anything.", thread_ts: event.ts });
    return;
  }

  const threadKey = event.thread_ts || event.ts;
  const historyKey = `${event.channel}-${threadKey}`;

  if (!conversationHistory.has(historyKey)) {
    conversationHistory.set(historyKey, []);
  }
  const history = conversationHistory.get(historyKey);
  history.push({ role: "user", content: userText });
  if (history.length > 20) history.splice(0, history.length - 20);

  try {
    const reply = await getClaudeReply(history);
    history.push({ role: "assistant", content: reply });
    await say({ text: reply, thread_ts: threadKey });
  } catch (err) {
    console.error("Claude error:", err.message);
    await say({
      text: "Sorry, something went wrong. Try again in a moment.",
      thread_ts: threadKey,
    });
  }
});

(async () => {
  await app.start();
  console.log("⚡ Slack bot is running!");
})();
