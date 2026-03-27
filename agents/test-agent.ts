import { agent } from "@21st-sdk/agent"

export default agent({
  model: "sonnet",
  permissionMode: "bypassPermissions",
  maxTurns: 5,
  systemPrompt: "You are a test agent.",
  tools: {},
});
