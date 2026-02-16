import type { ActionHandler } from "@/kernel/channels/orchestrator";
import type { UserAction } from "@/kernel/channels/classifier";
import type { ChannelSession } from "@/kernel/channels/session";
import type { IncomingMessage, OutgoingMessage } from "@/kernel/channels/types";
import type { GuestIntent } from "../schema";
import type { AccommodationListing } from "../types";
import type { MatchResult } from "@/kernel/schema/entity";
import { LISTINGS } from "../seed/data";
import parseIntent from "../skills/parse-intent";
import { matchListings } from "../skills/match-listings";
import { generateMatchDayPlan } from "../skills/generate-plan";
import {
  formatWelcome,
  formatHelp,
  formatIntentSummary,
  formatAccommodationResults,
  formatListingDetail,
  formatMatchDayPlan,
  formatShortlist,
} from "./formatter";

// Intent merge logic — mirrors app/api/refine/route.ts:29-45
function mergeIntent(current: GuestIntent, refined: GuestIntent): GuestIntent {
  return {
    guestCount: refined.guestCount !== 2 ? refined.guestCount : current.guestCount,
    dateRange: refined.dateRange || current.dateRange,
    budget: refined.budget || current.budget,
    preferredNeighborhoods: refined.preferredNeighborhoods.length > 0
      ? refined.preferredNeighborhoods
      : current.preferredNeighborhoods,
    targetMatches: refined.targetMatches.length > 0
      ? [...new Set([...current.targetMatches, ...refined.targetMatches])]
      : current.targetMatches,
    teamAffiliation: refined.teamAffiliation || current.teamAffiliation,
    amenityPreferences: [...new Set([...current.amenityPreferences, ...refined.amenityPreferences])],
    priorities: [...new Set([...current.priorities, ...refined.priorities])],
    transitPreference: refined.transitPreference !== "any"
      ? refined.transitPreference
      : current.transitPreference,
  };
}

// Typed accessors for the generic session store
function getIntent(session: ChannelSession): GuestIntent | null {
  return session.currentIntent as GuestIntent | null;
}

function getMatches(session: ChannelSession): MatchResult<AccommodationListing>[] {
  return session.matches as MatchResult<AccommodationListing>[];
}

export class AccommodationActionHandler implements ActionHandler {
  async handle(
    action: UserAction,
    session: ChannelSession,
    _message: IncomingMessage
  ): Promise<OutgoingMessage[]> {
    switch (action.type) {
      case "start":
      case "reset": {
        Object.assign(session, {
          state: "idle",
          currentIntent: null,
          matches: [],
          shortlist: [],
          currentPage: 0,
          viewingEntityId: null,
        });
        return [formatWelcome()];
      }

      case "help": {
        return [formatHelp()];
      }

      case "search": {
        session.state = "searching";
        const result = await parseIntent(action.query);
        const intent = result.data;
        const matches = matchListings(intent, LISTINGS, 10);

        Object.assign(session, {
          state: "results",
          currentIntent: intent,
          matches,
          currentPage: 0,
        });

        return [
          formatIntentSummary(intent, result.confidence, result.suggestedRefinements),
          formatAccommodationResults(matches, 0, session.shortlist),
        ];
      }

      case "refine": {
        const currentIntent = getIntent(session);
        if (!currentIntent) {
          return this.handle({ type: "search", query: action.query }, session, _message);
        }

        session.state = "refining";
        const result = await parseIntent(action.query);
        const merged = mergeIntent(currentIntent, result.data);
        const matches = matchListings(merged, LISTINGS, 10);

        Object.assign(session, {
          state: "results",
          currentIntent: merged,
          matches,
          currentPage: 0,
        });

        return [
          formatIntentSummary(merged, result.confidence, result.suggestedRefinements),
          formatAccommodationResults(matches, 0, session.shortlist),
        ];
      }

      case "view_listing": {
        const matches = getMatches(session);
        const match = matches.find((m) => m.entity.id === action.entityId);
        if (!match) {
          return [{ text: "Listing not found. Try searching again." }];
        }

        session.state = "detail";
        session.viewingEntityId = action.entityId;

        const isShortlisted = session.shortlist.includes(action.entityId);
        const targetMatchIds = getIntent(session)?.targetMatches || [];

        const messages: OutgoingMessage[] = [];
        const primaryMedia = match.entity.media.find((m) => m.isPrimary) || match.entity.media[0];
        if (primaryMedia) {
          messages.push({
            text: match.entity.title,
            imageUrl: primaryMedia.url,
          });
        }

        messages.push(formatListingDetail(match, isShortlisted, targetMatchIds));
        return messages;
      }

      case "view_results": {
        session.currentPage = action.page;
        return [formatAccommodationResults(getMatches(session), action.page, session.shortlist)];
      }

      case "add_shortlist": {
        if (!session.shortlist.includes(action.entityId)) {
          session.shortlist.push(action.entityId);
        }
        const matches = getMatches(session);
        const listing = matches.find((m) => m.entity.id === action.entityId);
        const title = listing?.entity.title || "Listing";
        return [{ text: `\u2764\ufe0f *${title}* added to your shortlist.`, parseMode: "Markdown" }];
      }

      case "remove_shortlist": {
        session.shortlist = session.shortlist.filter((id) => id !== action.entityId);
        const matches = getMatches(session);
        const listing = matches.find((m) => m.entity.id === action.entityId);
        const title = listing?.entity.title || "Listing";
        return [{ text: `Removed *${title}* from your shortlist.`, parseMode: "Markdown" }];
      }

      case "view_shortlist": {
        session.state = "shortlist";
        return [formatShortlist(getMatches(session), session.shortlist)];
      }

      case "view_plan": {
        const matches = getMatches(session);
        const match = matches.find((m) => m.entity.id === action.entityId);
        if (!match) {
          return [{ text: "Listing not found." }];
        }

        const plan = generateMatchDayPlan(match.entity, action.matchId);
        if (!plan) {
          return [{ text: "Could not generate a plan for this match." }];
        }

        session.state = "plan";
        return [formatMatchDayPlan(plan)];
      }

      case "back": {
        const matches = getMatches(session);
        if (session.state === "detail" || session.state === "plan" || session.state === "shortlist") {
          if (matches.length > 0) {
            session.state = "results";
            return [formatAccommodationResults(matches, session.currentPage, session.shortlist)];
          }
        }
        session.state = "idle";
        return [formatWelcome()];
      }

      default:
        return [formatHelp()];
    }
  }
}
