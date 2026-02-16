import type { AgentResponse } from "./client";

export type ProviderName = "mock" | "gemini" | "kimi" | "claude";

export interface LLMProvider {
  name: ProviderName;
  chat(systemPrompt: string, userMessage: string): Promise<string>;
}

/**
 * Parse a raw LLM JSON response into an AgentResponse.
 * The LLM is instructed to return JSON with { data, confidence, reasoning, suggestedRefinements }.
 * If the response is not valid JSON or missing fields, we wrap it gracefully.
 */
export function parseProviderResponse<T>(raw: string): AgentResponse<T> {
  // Strip markdown code fences if present
  let cleaned = raw.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, "").trim();
  }

  try {
    const parsed = JSON.parse(cleaned);

    // If the LLM returned the full AgentResponse shape
    if (parsed.data !== undefined && parsed.confidence !== undefined) {
      return {
        data: parsed.data as T,
        confidence: parsed.confidence,
        reasoning: parsed.reasoning || "",
        suggestedRefinements: parsed.suggestedRefinements || [],
        latencyMs: 0,
      };
    }

    // If the LLM returned just the data object directly
    return {
      data: parsed as T,
      confidence: 75,
      reasoning: "Parsed from LLM response",
      suggestedRefinements: [],
      latencyMs: 0,
    };
  } catch {
    throw new Error(`Failed to parse LLM response as JSON: ${cleaned.slice(0, 200)}`);
  }
}
