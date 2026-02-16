import type { GuestIntent } from "../schema";
import type { AgentResponse } from "@/kernel/agent/client";
import { MATCHES } from "../seed/data";

const TEAM_ALIASES: Record<string, string> = {
  canada: "Canada", aussies: "Australia", australia: "Australia",
  socceroos: "Australia", argentina: "Argentina", albiceleste: "Argentina",
  messi: "Argentina", germany: "Germany", japan: "Japan",
  morocco: "Morocco", peru: "Peru",
};

const NEIGHBORHOOD_KEYWORDS: Record<string, string[]> = {
  "downtown-yaletown": ["downtown", "yaletown", "central", "walk to stadium", "close to stadium"],
  "mount-pleasant": ["mount pleasant", "main st", "brewery", "breweries", "craft beer"],
  "commercial-drive": ["commercial drive", "the drive", "east van", "italian"],
  "gastown-chinatown": ["gastown", "chinatown", "historic", "heritage"],
  richmond: ["richmond", "asian food", "dim sum", "night market"],
  "burnaby-metrotown": ["burnaby", "metrotown", "suburban", "mall"],
  kitsilano: ["kitsilano", "kits", "beach", "ocean"],
};

const AMENITY_KEYWORDS: Record<string, string> = {
  wifi: "WiFi", kitchen: "Kitchen", ac: "AC", "air conditioning": "AC",
  parking: "Parking", gym: "Gym", pool: "Pool", washer: "Washer/Dryer",
  dryer: "Washer/Dryer", laundry: "Washer/Dryer", balcony: "Balcony",
  patio: "Patio", bbq: "BBQ", view: "Water View",
};

export default async function parseIntent(rawInput: string): Promise<AgentResponse<GuestIntent>> {
  // Simulate latency
  await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));

  const input = rawInput.toLowerCase();

  // Extract guest count
  let guestCount = 2; // default
  const guestMatch = input.match(/(\d+)\s*(guests?|people|persons?|of us|aussies?|friends?|mates?|travelers?)/);
  if (guestMatch) guestCount = parseInt(guestMatch[1]);
  else if (input.includes("couple") || input.includes("two of us")) guestCount = 2;
  else if (input.includes("solo") || input.includes("just me")) guestCount = 1;
  else if (input.includes("family")) guestCount = 4;
  else if (input.includes("group")) guestCount = 6;

  // Extract team affiliation
  let teamAffiliation: string | null = null;
  for (const [keyword, team] of Object.entries(TEAM_ALIASES)) {
    if (input.includes(keyword)) {
      teamAffiliation = team;
      break;
    }
  }

  // Extract target matches
  const targetMatches: string[] = [];
  if (teamAffiliation) {
    const teamMatches = MATCHES.filter(
      (m) =>
        m.teamA.toLowerCase() === teamAffiliation!.toLowerCase() ||
        m.teamB.toLowerCase() === teamAffiliation!.toLowerCase()
    );
    targetMatches.push(...teamMatches.map((m) => m.id));
  }
  if (input.includes("group stage")) {
    const groupMatches = MATCHES.filter((m) => m.stage === "Group Stage");
    for (const m of groupMatches) {
      if (!targetMatches.includes(m.id)) targetMatches.push(m.id);
    }
  }
  if (input.includes("quarter") || input.includes("knockout")) {
    const ko = MATCHES.find((m) => m.stage === "Quarter-Final");
    if (ko && !targetMatches.includes(ko.id)) targetMatches.push(ko.id);
  }
  if (input.includes("round of 32")) {
    const r32 = MATCHES.find((m) => m.stage === "Round of 32");
    if (r32 && !targetMatches.includes(r32.id)) targetMatches.push(r32.id);
  }
  if (input.includes("round of 16")) {
    const r16 = MATCHES.find((m) => m.stage === "Round of 16");
    if (r16 && !targetMatches.includes(r16.id)) targetMatches.push(r16.id);
  }

  // Infer date range from target matches
  let dateRange: { checkIn: string; checkOut: string } | null = null;
  if (targetMatches.length > 0) {
    const matchDates = targetMatches
      .map((id) => MATCHES.find((m) => m.id === id)?.date)
      .filter(Boolean) as string[];
    matchDates.sort();
    const first = new Date(matchDates[0] + "T00:00:00");
    const last = new Date(matchDates[matchDates.length - 1] + "T00:00:00");
    first.setDate(first.getDate() - 1); // arrive day before
    last.setDate(last.getDate() + 1); // leave day after
    dateRange = {
      checkIn: first.toISOString().split("T")[0],
      checkOut: last.toISOString().split("T")[0],
    };
  }
  // Check for explicit date mentions
  const dateMatch = input.match(/(june|jul)\s*(\d{1,2})/gi);
  if (dateMatch && dateMatch.length >= 2) {
    const parseMonthDay = (s: string) => {
      const m = s.match(/(june|jul)\s*(\d{1,2})/i);
      if (!m) return null;
      const month = m[1].toLowerCase().startsWith("jun") ? "06" : "07";
      return `2026-${month}-${m[2].padStart(2, "0")}`;
    };
    const d1 = parseMonthDay(dateMatch[0]);
    const d2 = parseMonthDay(dateMatch[1]);
    if (d1 && d2) dateRange = { checkIn: d1, checkOut: d2 };
  }

  // Extract budget
  let budget: { min: number; max: number } | null = null;
  const budgetMatch = input.match(/\$(\d+)/g);
  if (budgetMatch) {
    const amounts = budgetMatch.map((b) => parseInt(b.replace("$", "")));
    if (amounts.length >= 2) {
      budget = { min: Math.min(...amounts), max: Math.max(...amounts) };
    } else {
      budget = { min: 0, max: amounts[0] };
    }
  }
  if (input.includes("budget") || input.includes("cheap") || input.includes("affordable")) {
    if (!budget) budget = { min: 0, max: 150 };
  }
  if (input.includes("luxury") || input.includes("premium") || input.includes("splurge")) {
    if (!budget) budget = { min: 300, max: 800 };
  }
  if (input.includes("mid-range") || input.includes("moderate") || input.includes("reasonable")) {
    if (!budget) budget = { min: 150, max: 300 };
  }

  // Extract neighborhood preferences
  const preferredNeighborhoods: string[] = [];
  for (const [id, keywords] of Object.entries(NEIGHBORHOOD_KEYWORDS)) {
    if (keywords.some((kw) => input.includes(kw))) {
      preferredNeighborhoods.push(id);
    }
  }

  // Extract amenity preferences
  const amenityPreferences: string[] = [];
  for (const [keyword, amenity] of Object.entries(AMENITY_KEYWORDS)) {
    if (input.includes(keyword) && !amenityPreferences.includes(amenity)) {
      amenityPreferences.push(amenity);
    }
  }

  // Extract priorities
  const priorities: string[] = [];
  if (input.includes("close") || input.includes("walk") || input.includes("near stadium")) {
    priorities.push("close to stadium");
  }
  if (input.includes("budget") || input.includes("cheap") || input.includes("affordable")) {
    priorities.push("budget-friendly");
  }
  if (input.includes("local") || input.includes("authentic") || input.includes("neighborhood")) {
    priorities.push("local experience");
  }
  if (input.includes("transit") || input.includes("skytrain") || input.includes("train")) {
    priorities.push("transit-accessible");
  }
  if (input.includes("family") || input.includes("kid")) {
    priorities.push("family-friendly");
  }
  if (input.includes("group") || input.includes("crew") || input.includes("mates")) {
    priorities.push("group-friendly");
  }

  // Transit preference
  let transitPreference: "walking" | "transit" | "any" = "any";
  if (input.includes("walk") && !input.includes("transit")) transitPreference = "walking";
  else if (input.includes("transit") || input.includes("skytrain")) transitPreference = "transit";

  const intent: GuestIntent = {
    guestCount,
    dateRange,
    budget,
    preferredNeighborhoods,
    targetMatches,
    teamAffiliation,
    amenityPreferences,
    priorities,
    transitPreference,
  };

  // Calculate confidence
  const filledFields = [
    guestCount > 0,
    dateRange !== null,
    budget !== null,
    preferredNeighborhoods.length > 0,
    targetMatches.length > 0,
  ].filter(Boolean).length;
  const confidence = Math.min(95, 40 + filledFields * 12);

  // Generate suggested refinements
  const suggestedRefinements: string[] = [];
  if (!dateRange) suggestedRefinements.push("When are you visiting?");
  if (!budget) suggestedRefinements.push("What's your budget per night?");
  if (preferredNeighborhoods.length === 0) suggestedRefinements.push("Any neighborhood preference?");
  if (targetMatches.length === 0) suggestedRefinements.push("Which matches are you attending?");

  return {
    data: intent,
    confidence,
    reasoning: `Parsed ${filledFields}/5 key intent dimensions from natural language input.`,
    suggestedRefinements,
    latencyMs: 0, // will be overwritten by client
  };
}
