"use client";

import { createContext, useContext, useReducer, useCallback, type ReactNode } from "react";
import type { AgentMessage } from "@/kernel/schema";
import type { GuestIntent } from "@/domains/accommodation/schema";
import type { AccommodationListing } from "@/domains/accommodation/types";
import type { MatchResult } from "@/kernel/schema/entity";
import { generateId } from "./utils";

interface IntentState {
  sessionId: string;
  rawInput: string;
  currentIntent: GuestIntent | null;
  matches: MatchResult<AccommodationListing>[];
  shortlist: string[];
  conversation: AgentMessage[];
  viewState: "landing" | "parsing" | "results" | "detail" | "refining";
  confidence: number;
}

type IntentAction =
  | { type: "SET_RAW_INPUT"; payload: string }
  | { type: "SET_INTENT"; payload: GuestIntent }
  | { type: "SET_MATCHES"; payload: MatchResult<AccommodationListing>[] }
  | { type: "SET_VIEW"; payload: IntentState["viewState"] }
  | { type: "ADD_TO_SHORTLIST"; payload: string }
  | { type: "REMOVE_FROM_SHORTLIST"; payload: string }
  | { type: "ADD_MESSAGE"; payload: AgentMessage }
  | { type: "SET_CONFIDENCE"; payload: number }
  | { type: "RESET" };

function reducer(state: IntentState, action: IntentAction): IntentState {
  switch (action.type) {
    case "SET_RAW_INPUT":
      return { ...state, rawInput: action.payload };
    case "SET_INTENT":
      return { ...state, currentIntent: action.payload };
    case "SET_MATCHES":
      return { ...state, matches: action.payload };
    case "SET_VIEW":
      return { ...state, viewState: action.payload };
    case "ADD_TO_SHORTLIST":
      if (state.shortlist.includes(action.payload)) return state;
      return { ...state, shortlist: [...state.shortlist, action.payload] };
    case "REMOVE_FROM_SHORTLIST":
      return { ...state, shortlist: state.shortlist.filter((id) => id !== action.payload) };
    case "ADD_MESSAGE":
      return { ...state, conversation: [...state.conversation, action.payload] };
    case "SET_CONFIDENCE":
      return { ...state, confidence: action.payload };
    case "RESET":
      return { ...initialState, sessionId: generateId() };
    default:
      return state;
  }
}

const initialState: IntentState = {
  sessionId: "",
  rawInput: "",
  currentIntent: null,
  matches: [],
  shortlist: [],
  conversation: [],
  viewState: "landing",
  confidence: 0,
};

interface IntentContextValue {
  state: IntentState;
  setRawInput: (input: string) => void;
  setIntent: (intent: GuestIntent) => void;
  setMatches: (matches: MatchResult<AccommodationListing>[]) => void;
  setView: (view: IntentState["viewState"]) => void;
  addToShortlist: (id: string) => void;
  removeFromShortlist: (id: string) => void;
  addMessage: (msg: Omit<AgentMessage, "id" | "timestamp">) => void;
  setConfidence: (score: number) => void;
  reset: () => void;
}

const IntentContext = createContext<IntentContextValue | null>(null);

export function IntentProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    sessionId: generateId(),
  });

  const setRawInput = useCallback((input: string) => dispatch({ type: "SET_RAW_INPUT", payload: input }), []);
  const setIntent = useCallback((intent: GuestIntent) => dispatch({ type: "SET_INTENT", payload: intent }), []);
  const setMatches = useCallback((matches: MatchResult<AccommodationListing>[]) => dispatch({ type: "SET_MATCHES", payload: matches }), []);
  const setView = useCallback((view: IntentState["viewState"]) => dispatch({ type: "SET_VIEW", payload: view }), []);
  const addToShortlist = useCallback((id: string) => dispatch({ type: "ADD_TO_SHORTLIST", payload: id }), []);
  const removeFromShortlist = useCallback((id: string) => dispatch({ type: "REMOVE_FROM_SHORTLIST", payload: id }), []);
  const addMessage = useCallback(
    (msg: Omit<AgentMessage, "id" | "timestamp">) =>
      dispatch({ type: "ADD_MESSAGE", payload: { ...msg, id: generateId(), timestamp: Date.now() } }),
    []
  );
  const setConfidence = useCallback((score: number) => dispatch({ type: "SET_CONFIDENCE", payload: score }), []);
  const reset = useCallback(() => dispatch({ type: "RESET" }), []);

  return (
    <IntentContext.Provider
      value={{ state, setRawInput, setIntent, setMatches, setView, addToShortlist, removeFromShortlist, addMessage, setConfidence, reset }}
    >
      {children}
    </IntentContext.Provider>
  );
}

export function useIntent() {
  const ctx = useContext(IntentContext);
  if (!ctx) throw new Error("useIntent must be used within IntentProvider");
  return ctx;
}
