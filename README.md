# OmniAgent Platform

A unified, high-performance agentic platform for lead generation, research, and outreach, built with the **21st Agents SDK**.

## Features

- 🌐 **Web Scraper Agent**: Extract structured data from dynamic websites using Browser Use.
- 🔍 **Lead Researcher Agent**: Qualify leads via Exa.ai and send Slack alerts for high-value prospects.
- ✉️ **Email Outreach Agent**: Manage cold outreach, inbox reviews, and auto-replies via AgentMail.
- ✨ **Premium Light UI**: A breezy, modern interface with glassmorphism and smooth animations.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **SDK**: [21st.dev Agents SDK](https://21st.dev/agents)
- **Styling**: Tailwind CSS + Framer Motion
- **Integrations**: Browser Use, Exa.ai, Slack, AgentMail

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Edit `.env.local` and add your API keys:
   - `API_KEY_21ST`: Your server-side key from 21st.dev.
   - `BROWSER_USE_API_KEY`: For the Web Scraper.
   - `EXA_API_KEY` & `SLACK_WEBHOOK_URL`: For the Lead Researcher.
   - `AGENTMAIL_API_KEY` & `AGENTMAIL_INBOX_ID`: For Email Outreach.

3. **Deploy Agents**:
   Follow the 21st SDK instructions to deploy the agents in the `agents/` directory.

4. **Run Locally**:
   ```bash
   npm run dev
   ```

## Workflow Example

1. **Scrape**: "Get all team members and roles from https://example.ai/about"
2. **Research**: "Research the CTO of Example Corp — john@example.ai"
3. **Outreach**: "Send a personalized intro email to john@example.ai mentioning his recent work in AI."

---
Built with ❤️ by OmniAgent Team.
