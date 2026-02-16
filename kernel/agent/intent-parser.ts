import type { AgentResponse } from "./client";

export interface IntentParser<TInput, TOutput> {
  parse(input: TInput): Promise<AgentResponse<TOutput>>;
}
