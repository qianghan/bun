import type { AgentMessage } from "./types";
import type { ParsedIntent, Refinement } from "./intent";
import type { MatchResult } from "./entity";

export interface SessionState {
  id: string;
  currentIntent: ParsedIntent | null;
  matches: MatchResult[];
  shortlist: string[]; // entity IDs
  conversation: AgentMessage[];
  refinements: Refinement[];
  createdAt: number;
}

export type ViewState = "landing" | "parsing" | "results" | "detail" | "refining" | "hosting";

export interface AppConfig {
  agentProvider: "mock" | "gemini" | "kimi" | "claude";
  domain: string;
  maxResults: number;
  cacheTTL: number;
}
