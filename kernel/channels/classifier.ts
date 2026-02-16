import type { IncomingMessage } from "./types";
import type { ConversationState } from "./session";

export type UserAction =
  | { type: "start" }
  | { type: "help" }
  | { type: "reset" }
  | { type: "search"; query: string }
  | { type: "refine"; query: string }
  | { type: "view_listing"; entityId: string }
  | { type: "view_results"; page: number }
  | { type: "add_shortlist"; entityId: string }
  | { type: "remove_shortlist"; entityId: string }
  | { type: "view_shortlist" }
  | { type: "view_plan"; entityId: string; matchId: string }
  | { type: "back" };

export function classifyMessage(
  message: IncomingMessage,
  state: ConversationState
): UserAction {
  const text = message.text.trim();

  // Commands (highest priority)
  if (message.type === "command" || text.startsWith("/")) {
    const lower = text.toLowerCase();
    if (lower === "/start") return { type: "start" };
    if (lower === "/help") return { type: "help" };
    if (lower === "/reset") return { type: "reset" };
    if (lower === "/shortlist") return { type: "view_shortlist" };
    if (lower.startsWith("/search ")) {
      return { type: "search", query: text.slice(8).trim() };
    }
    // Unknown command → treat as search
    return { type: "search", query: text.slice(1).trim() || "help" };
  }

  // Callback data (button presses)
  if (message.type === "callback") {
    const data = text;
    if (data.startsWith("view:")) {
      return { type: "view_listing", entityId: data.slice(5) };
    }
    if (data.startsWith("page:")) {
      return { type: "view_results", page: parseInt(data.slice(5), 10) };
    }
    if (data.startsWith("shortlist:")) {
      return { type: "add_shortlist", entityId: data.slice(10) };
    }
    if (data.startsWith("unshortlist:")) {
      return { type: "remove_shortlist", entityId: data.slice(12) };
    }
    if (data.startsWith("plan:")) {
      const parts = data.slice(5).split(":");
      return { type: "view_plan", entityId: parts[0], matchId: parts[1] };
    }
    if (data === "back") return { type: "back" };
    if (data === "shortlist") return { type: "view_shortlist" };
    if (data === "help") return { type: "help" };
    if (data === "reset") return { type: "reset" };
    // Unknown callback → ignore
    return { type: "help" };
  }

  // Free text — route based on current state
  if (state === "idle" || state === "searching") {
    return { type: "search", query: text };
  }
  if (state === "results" || state === "detail" || state === "refining") {
    return { type: "refine", query: text };
  }

  // Default: treat as new search
  return { type: "search", query: text };
}
