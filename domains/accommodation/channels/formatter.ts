import type { OutgoingMessage, ResponseButton } from "@/kernel/channels/types";
import type { MatchResult } from "@/kernel/schema/entity";
import type { AccommodationListing } from "../types";
import type { GuestIntent } from "../schema";
import type { MatchDayPlan } from "../skills/generate-plan";
import { formatCAD, formatNightlyRate } from "@/lib/currency";
import { MATCHES } from "../seed/data";

const PER_PAGE = 3;

export function formatWelcome(): OutgoingMessage {
  return {
    text: [
      "*Welcome to IntentOS* \u26bd\ufe0f",
      "",
      "I help you find World Cup 2026 Vancouver accommodation through natural language.",
      "",
      "Try something like:",
      '\u2022 "4 Aussies for the group stage"',
      '\u2022 "Budget-friendly spot near transit"',
      '\u2022 "Luxury walkable place for a couple"',
      "",
      "Or use commands:",
      "/search <query> \u2014 Find accommodation",
      "/shortlist \u2014 View saved listings",
      "/help \u2014 Show all commands",
      "/reset \u2014 Start over",
    ].join("\n"),
    parseMode: "Markdown",
    buttons: [
      [
        { id: "help", label: "Help", data: "help" },
      ],
    ],
  };
}

export function formatHelp(): OutgoingMessage {
  return {
    text: [
      "*IntentOS Commands*",
      "",
      "/search <query> \u2014 Search accommodation",
      "/shortlist \u2014 View saved listings",
      "/reset \u2014 Clear session & start over",
      "/help \u2014 Show this message",
      "",
      "*How it works:*",
      "1. Describe what you need in natural language",
      "2. I'll parse your intent and match listings",
      "3. Browse results, view details, get match-day plans",
      "4. Shortlist your favorites",
      "",
      "Just type a query to get started!",
    ].join("\n"),
    parseMode: "Markdown",
  };
}

export function formatIntentSummary(
  intent: GuestIntent,
  confidence: number,
  refinements: string[]
): OutgoingMessage {
  const lines: string[] = [
    `*Search Summary* (${confidence}% confidence)`,
    "",
    `\ud83d\udc65 ${intent.guestCount} guest${intent.guestCount !== 1 ? "s" : ""}`,
  ];

  if (intent.teamAffiliation) {
    lines.push(`\ud83c\udfc3 Team: ${intent.teamAffiliation}`);
  }

  if (intent.dateRange) {
    lines.push(`\ud83d\udcc5 ${intent.dateRange.checkIn} \u2192 ${intent.dateRange.checkOut}`);
  }

  if (intent.budget) {
    lines.push(`\ud83d\udcb0 ${formatCAD(intent.budget.min)} \u2013 ${formatCAD(intent.budget.max)}/night`);
  }

  if (intent.targetMatches.length > 0) {
    const matchNames = intent.targetMatches
      .map((id) => {
        const m = MATCHES.find((match) => match.id === id);
        return m ? `${m.teamA} vs ${m.teamB}` : id;
      })
      .join(", ");
    lines.push(`\u26bd ${matchNames}`);
  }

  if (intent.preferredNeighborhoods.length > 0) {
    lines.push(`\ud83d\udccd ${intent.preferredNeighborhoods.join(", ")}`);
  }

  if (intent.amenityPreferences.length > 0) {
    lines.push(`\u2728 ${intent.amenityPreferences.join(", ")}`);
  }

  if (refinements.length > 0) {
    lines.push("", "_Suggestions:_");
    for (const r of refinements) {
      lines.push(`\u2022 ${r}`);
    }
  }

  return { text: lines.join("\n"), parseMode: "Markdown" };
}

export function formatAccommodationResults(
  matches: MatchResult<AccommodationListing>[],
  page: number,
  shortlist: string[]
): OutgoingMessage {
  if (matches.length === 0) {
    return {
      text: "No listings found matching your criteria. Try broadening your search or type /reset to start over.",
      buttons: [[{ id: "reset", label: "Start Over", data: "reset" }]],
    };
  }

  const totalPages = Math.ceil(matches.length / PER_PAGE);
  const start = page * PER_PAGE;
  const pageMatches = matches.slice(start, start + PER_PAGE);

  const lines: string[] = [
    `*${matches.length} listings found* (page ${page + 1}/${totalPages})`,
    "",
  ];

  const buttons: ResponseButton[][] = [];

  for (const match of pageMatches) {
    const listing = match.entity;
    const attrs = listing.attributes;
    const isShortlisted = shortlist.includes(listing.id);
    const bcDist = attrs.venueDistances[0];

    lines.push(
      `*${listing.title}*`,
      `${match.score.overall}% match \u2022 ${formatNightlyRate(listing.pricing.basePrice.value)}`,
      `\ud83d\udecf ${attrs.bedrooms}BR/${attrs.bathrooms}BA \u2022 \ud83d\udc65 ${attrs.maxGuests} guests`,
    );

    if (bcDist) {
      const transit = bcDist.walkMinutes <= 20
        ? `\ud83d\udeb6 ${bcDist.walkMinutes} min walk`
        : `\ud83d\ude87 ${bcDist.transitMinutes} min transit`;
      lines.push(`${transit} to BC Place`);
    }

    if (match.highlights.length > 0) {
      lines.push(match.highlights.join(" \u2022 "));
    }

    lines.push("");

    // Buttons for this listing
    const row: ResponseButton[] = [
      { id: `view-${listing.id}`, label: "View", data: `view:${listing.id}` },
    ];
    if (isShortlisted) {
      row.push({ id: `unsave-${listing.id}`, label: "\u2764\ufe0f Saved", data: `unshortlist:${listing.id}` });
    } else {
      row.push({ id: `save-${listing.id}`, label: "Shortlist", data: `shortlist:${listing.id}` });
    }
    buttons.push(row);
  }

  // Navigation
  const nav: ResponseButton[] = [];
  if (page > 0) {
    nav.push({ id: "prev", label: "\u2b05 Previous", data: `page:${page - 1}` });
  }
  if (page < totalPages - 1) {
    nav.push({ id: "next", label: "Next \u27a1", data: `page:${page + 1}` });
  }
  if (nav.length > 0) buttons.push(nav);

  // Shortlist button
  buttons.push([{ id: "view-shortlist", label: "\ud83d\udcda View Shortlist", data: "shortlist" }]);

  return { text: lines.join("\n"), parseMode: "Markdown", buttons };
}

export function formatListingDetail(
  match: MatchResult<AccommodationListing>,
  isShortlisted: boolean,
  targetMatchIds: string[]
): OutgoingMessage {
  const listing = match.entity;
  const attrs = listing.attributes;
  const bcDist = attrs.venueDistances[0];

  const lines: string[] = [
    `*${listing.title}*`,
    "",
    listing.description,
    "",
    `\ud83d\udcb0 ${formatNightlyRate(listing.pricing.basePrice.value)}`,
    `\ud83d\udecf ${attrs.bedrooms} BR \u2022 ${attrs.bathrooms} BA \u2022 \ud83d\udc65 ${attrs.maxGuests} guests`,
    `\ud83c\udfe0 ${attrs.propertyType}`,
  ];

  if (bcDist) {
    lines.push(
      "",
      "*Getting to BC Place:*",
      `\ud83d\udeb6 ${bcDist.walkMinutes} min walk`,
      `\ud83d\ude87 ${bcDist.transitMinutes} min transit`,
    );
  }

  if (attrs.nearestStations.length > 0) {
    const station = attrs.nearestStations[0];
    lines.push(`\ud83d\ude89 ${station.stationName} (${station.line} line) \u2014 ${station.walkMinutes} min walk`);
  }

  if (attrs.amenities.length > 0) {
    lines.push("", `*Amenities:* ${attrs.amenities.join(", ")}`);
  }

  // Confidence signals
  lines.push(
    "",
    `*Match: ${match.score.overall}%* \u2014 ${match.confidence.summary}`,
  );
  for (const signal of match.confidence.signals) {
    const icon = signal.level === "high" ? "\ud83d\udfe2" : signal.level === "medium" ? "\ud83d\udfe1" : "\ud83d\udd34";
    lines.push(`${icon} ${signal.label}: ${signal.detail}`);
  }

  if (attrs.superhost) lines.push("\n\u2b50 Superhost");
  if (attrs.instantBook) lines.push("\u26a1 Instant Book");

  // Buttons
  const buttons: ResponseButton[][] = [];

  // Match-day plan buttons
  if (targetMatchIds.length > 0) {
    const planButtons: ResponseButton[] = targetMatchIds.slice(0, 3).map((matchId) => {
      const m = MATCHES.find((match) => match.id === matchId);
      const label = m ? `Plan: ${m.teamA.slice(0, 3)} v ${m.teamB.slice(0, 3)}` : "Plan";
      return { id: `plan-${matchId}`, label, data: `plan:${listing.id}:${matchId}` };
    });
    buttons.push(planButtons);
  }

  // Shortlist + back
  const actionRow: ResponseButton[] = [];
  if (isShortlisted) {
    actionRow.push({ id: "unsave", label: "\u2764\ufe0f Saved", data: `unshortlist:${listing.id}` });
  } else {
    actionRow.push({ id: "save", label: "Shortlist", data: `shortlist:${listing.id}` });
  }
  actionRow.push({ id: "back", label: "\u2b05 Back", data: "back" });
  buttons.push(actionRow);

  return { text: lines.join("\n"), parseMode: "Markdown", buttons };
}

export function formatMatchDayPlan(plan: MatchDayPlan): OutgoingMessage {
  const lines: string[] = [
    `*Match-Day Plan: ${plan.match.teamA} vs ${plan.match.teamB}*`,
    `${plan.match.stage} \u2022 ${plan.match.date}`,
    "",
  ];

  for (const event of plan.timeline) {
    const icon = {
      departure: "\ud83c\udfe0",
      transit: "\ud83d\ude87",
      arrival: "\ud83c\udfdf\ufe0f",
      event: "\u26bd",
      dining: "\ud83c\udf7d\ufe0f",
      return: "\ud83c\udfe0",
    }[event.type];

    lines.push(`${icon} *${event.time}* \u2014 ${event.label}`);
    if (event.detail) lines.push(`   _${event.detail}_`);
  }

  lines.push("", `_${plan.summary}_`);

  return {
    text: lines.join("\n"),
    parseMode: "Markdown",
    buttons: [[{ id: "back", label: "\u2b05 Back to listing", data: "back" }]],
  };
}

export function formatShortlist(
  matches: MatchResult<AccommodationListing>[],
  shortlistIds: string[]
): OutgoingMessage {
  const shortlisted = matches.filter((m) => shortlistIds.includes(m.entity.id));

  if (shortlisted.length === 0) {
    return {
      text: "*Your Shortlist*\n\nNo saved listings yet. Browse results and tap Shortlist to save your favorites.",
      parseMode: "Markdown",
      buttons: [[{ id: "back", label: "\u2b05 Back to results", data: "back" }]],
    };
  }

  const lines: string[] = [
    `*Your Shortlist* (${shortlisted.length} listing${shortlisted.length !== 1 ? "s" : ""})`,
    "",
  ];

  const buttons: ResponseButton[][] = [];

  for (const match of shortlisted) {
    const listing = match.entity;
    lines.push(
      `*${listing.title}*`,
      `${match.score.overall}% match \u2022 ${formatNightlyRate(listing.pricing.basePrice.value)}`,
      "",
    );

    buttons.push([
      { id: `view-${listing.id}`, label: "View", data: `view:${listing.id}` },
      { id: `remove-${listing.id}`, label: "Remove", data: `unshortlist:${listing.id}` },
    ]);
  }

  buttons.push([{ id: "back", label: "\u2b05 Back to results", data: "back" }]);

  return { text: lines.join("\n"), parseMode: "Markdown", buttons };
}
