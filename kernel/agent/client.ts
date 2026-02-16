import { getAgentConfig } from "./config";
import type { LLMProvider, ProviderName } from "./provider";
import { parseProviderResponse } from "./provider";
import { GeminiProvider } from "./providers/gemini";
import { KimiProvider } from "./providers/kimi";
import { ClaudeProvider } from "./providers/claude";

export interface AgentResponse<T> {
  data: T;
  confidence: number;
  reasoning: string;
  suggestedRefinements: string[];
  latencyMs: number;
}

export interface AgentClient {
  provider: ProviderName;
  parse<TInput, TOutput>(
    input: TInput,
    skill: string,
    systemPrompt?: string
  ): Promise<AgentResponse<TOutput>>;
}

function createProvider(): { name: ProviderName; llm: LLMProvider | null } {
  const config = getAgentConfig();
  const name = config.provider;

  switch (name) {
    case "gemini": {
      if (!config.geminiApiKey) throw new Error("GEMINI_API_KEY is required for gemini provider");
      return { name, llm: new GeminiProvider(config.geminiApiKey, config.geminiModel) };
    }
    case "kimi": {
      if (!config.kimiApiKey) throw new Error("KIMI_API_KEY is required for kimi provider");
      return { name, llm: new KimiProvider(config.kimiApiKey, config.kimiModel) };
    }
    case "claude": {
      if (!config.claudeApiKey) throw new Error("ANTHROPIC_API_KEY is required for claude provider");
      return { name, llm: new ClaudeProvider(config.claudeApiKey, config.claudeModel) };
    }
    case "mock":
    default:
      return { name: "mock", llm: null };
  }
}

const RESPONSE_FORMAT_INSTRUCTION = `

IMPORTANT: Your response MUST be valid JSON with this exact structure:
{
  "data": <the requested output object>,
  "confidence": <number 0-100>,
  "reasoning": "<brief explanation of your analysis>",
  "suggestedRefinements": ["<follow-up question 1>", "<follow-up question 2>"]
}`;

export function createAgentClient(): AgentClient {
  const { name, llm } = createProvider();

  return {
    provider: name,
    async parse<TInput, TOutput>(
      input: TInput,
      skill: string,
      systemPrompt?: string
    ): Promise<AgentResponse<TOutput>> {
      const start = Date.now();

      // Mock mode: use local skill implementations
      if (name === "mock" || !llm) {
        const skillModule = await import(`@/domains/accommodation/skills/${skill}`);
        const result = await skillModule.default(input);
        return { ...result, latencyMs: Date.now() - start };
      }

      // Real LLM mode: use provider + system prompt
      if (!systemPrompt) {
        throw new Error(`systemPrompt is required for real LLM provider (${name})`);
      }

      const fullPrompt = systemPrompt + RESPONSE_FORMAT_INSTRUCTION;
      const userMessage = typeof input === "string" ? input : JSON.stringify(input);

      const rawResponse = await llm.chat(fullPrompt, userMessage);
      const parsed = parseProviderResponse<TOutput>(rawResponse);

      return {
        ...parsed,
        latencyMs: Date.now() - start,
      };
    },
  };
}
