import { agent, tool } from "@21st-sdk/agent"
import { z } from "zod"

// Helper for tool results
const toolTextResult = (data: any) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }]
});

export const leadResearchTools = {
  research_lead: tool({
    description: "Search for a person or company using Exa.ai (better for people/entities than regular WebSearch)",
    inputSchema: z.object({
      query: z.string().describe("Search query, e.g., 'John Doe from Stripe' or 'john@acme.ai'"),
      useExa: z.boolean().default(true),
    }),
    execute: async ({ query, useExa }) => {
      const apiKey = process.env.EXA_API_KEY;
      if (!apiKey) return toolTextResult({ error: "EXA_API_KEY is not configured" });

      try {
        const response = await fetch("https://api.exa.ai/search", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
          },
          body: JSON.stringify({
            query,
            useAutoprompt: true,
            numResults: 5,
            type: "neural",
          }),
        });

        if (!response.ok) {
          return toolTextResult({ error: `Exa API error: ${response.statusText}` });
        }

        const data = await response.json();
        return toolTextResult(data.results.map((r: any) => ({
          title: r.title,
          url: r.url,
          score: r.score,
          snippet: r.text,
        })));
      } catch (error: any) {
        return toolTextResult({ error: error.message });
      }
    },
  }),

  send_slack_alert: tool({
    description: "Send a notification about a qualified lead to Slack",
    inputSchema: z.object({
      channel: z.string().optional(),
      message: z.string(),
      leadData: z.any().optional(),
    }),
    execute: async ({ message, leadData }) => {
      const webhookUrl = process.env.SLACK_WEBHOOK_URL;
      if (!webhookUrl) return toolTextResult({ error: "SLACK_WEBHOOK_URL is not configured" });

      try {
        const payload = {
          text: `🚀 *New Lead Qualified!*\n${message}`,
          attachments: leadData ? [
            {
              color: "#36a64f",
              fields: Object.entries(leadData).map(([key, value]) => ({
                title: key,
                value: String(value),
                short: true,
              })),
            }
          ] : [],
        };

        const response = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          return toolTextResult({ error: `Slack error: ${response.statusText}` });
        }

        return toolTextResult({ sent: true });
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
  systemPrompt: `You are a high-fidelity Lead Research Agent.
Your goal is to find, qualify, and alert the team about potential high-value leads.

Workflow:
1. When given an email or name, use 'research_lead' to find online profiles (LinkedIn, Twitter, Github, News).
2. Synthesize the findings into a lead qualification report (Role, Seniority, Company Stage, Tech Stack).
3. If the lead looks "interesting" (e.g., founder, CTO, lead engineer at a growing startup), use 'send_slack_alert' to notify the team.

Tone: Professional, investigative, data-driven.
If credentials (Exa/Slack) are missing, notify the user immediately.`,
  tools: leadResearchTools,
});
