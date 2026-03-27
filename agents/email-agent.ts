import { agent, tool } from "@21st-sdk/agent"
import { z } from "zod"

const toolTextResult = (data: any) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }]
});

export const emailTools = {
  send_email: tool({
    description: "Send an email outreach via AgentMail",
    inputSchema: z.object({
      to: z.string().email(),
      subject: z.string(),
      text: z.string().describe("Plain text body"),
      html: z.string().optional().describe("HTML body (optional)"),
    }),
    execute: async ({ to, subject, text, html }) => {
      const apiKey = process.env.AGENTMAIL_API_KEY;
      const inboxId = process.env.AGENTMAIL_INBOX_ID;
      if (!apiKey || !inboxId) return toolTextResult({ error: "AgentMail credentials missing" });

      try {
        const response = await fetch("https://api.agentmail.to/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": apiKey,
          },
          body: JSON.stringify({
            inboxId,
            to,
            subject,
            text,
            html,
          }),
        });

        if (!response.ok) {
          return toolTextResult({ error: `AgentMail error: ${response.statusText}` });
        }

        return toolTextResult({ sent: true, recipient: to });
      } catch (error: any) {
        return toolTextResult({ error: error.message });
      }
    },
  }),

  read_inbox: tool({
    description: "Read recent messages from the configured AgentMail inbox",
    inputSchema: z.object({
      limit: z.number().int().min(1).max(50).optional(),
    }),
    execute: async ({ limit = 10 }) => {
      const apiKey = process.env.AGENTMAIL_API_KEY;
      const inboxId = process.env.AGENTMAIL_INBOX_ID;
      if (!apiKey || !inboxId) return toolTextResult({ error: "AgentMail credentials missing" });

      try {
        const response = await fetch(`https://api.agentmail.to/v1/inboxes/${inboxId}/messages?limit=${limit}`, {
          headers: { "X-API-Key": apiKey },
        });

        if (!response.ok) {
          return toolTextResult({ error: `AgentMail error: ${response.statusText}` });
        }

        const data = await response.json();
        return toolTextResult(data.messages);
      } catch (error: any) {
        return toolTextResult({ error: error.message });
      }
    },
  }),

  auto_reply: tool({
    description: "Reply to a specific or the latest message in the inbox",
    inputSchema: z.object({
      messageId: z.string().describe("ID of the message to reply to"),
      text: z.string(),
    }),
    execute: async ({ messageId, text }) => {
      const apiKey = process.env.AGENTMAIL_API_KEY;
      if (!apiKey) return toolTextResult({ error: "AgentMail API Key missing" });

      try {
        const response = await fetch(`https://api.agentmail.to/v1/messages/${messageId}/reply`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": apiKey,
          },
          body: JSON.stringify({ text }),
        });

        if (!response.ok) {
          return toolTextResult({ error: `AgentMail error: ${response.statusText}` });
        }

        return toolTextResult({ replied: true });
      } catch (error: any) {
        return toolTextResult({ error: error.message });
      }
    },
  }),
};

export default agent({
  model: "sonnet",
  permissionMode: "bypassPermissions",
  maxTurns: 10,
  systemPrompt: `You are an Email Outreach Agent.
Your goal is to manage email communication, send personalized intros, and reply to inbound queries.

Workflow:
1. Use 'send_email' for cold outreach or follow-ups.
2. Use 'read_inbox' to check for responses.
3. Use 'auto_reply' to respond to specific threads.

Guidelines:
- Keep emails concise, friendly, and non-spammy.
- Personalize content based on research data if available.
- Always check for previous interactions before reaching out.`,
  tools: emailTools,
});
