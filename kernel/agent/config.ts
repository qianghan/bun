import type { ProviderName } from "./provider";

export interface AgentConfig {
  provider: ProviderName;
  geminiApiKey?: string;
  geminiModel?: string;
  kimiApiKey?: string;
  kimiModel?: string;
  claudeApiKey?: string;
  claudeModel?: string;
}

export function getAgentConfig(): AgentConfig {
  const provider = (process.env.AGENT_PROVIDER || "gemini") as ProviderName;

  return {
    provider,
    geminiApiKey: process.env.GEMINI_API_KEY,
    geminiModel: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    kimiApiKey: process.env.KIMI_API_KEY,
    kimiModel: process.env.KIMI_MODEL || "moonshot-v1-8k",
    claudeApiKey: process.env.ANTHROPIC_API_KEY,
    claudeModel: process.env.CLAUDE_MODEL || "claude-sonnet-4-5-20250929",
  };
}
