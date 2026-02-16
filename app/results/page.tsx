"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Map as MapIcon, List, Loader2 } from "lucide-react";
import { MobileShell } from "@/components/ui/mobile-shell";
import { PageHeader } from "@/components/ui/page-header";
import { IntentCard } from "@/components/intent/intent-card";
import { ListingCard } from "@/components/results/listing-card";
import { RefinementChips } from "@/components/results/refinement-chips";
import { ChatInput } from "@/components/intent/chat-input";
import { ZoneMap } from "@/components/explore/zone-map";
import { useIntent } from "@/lib/intent-context";

export default function ResultsPage() {
  const { state, setMatches, setIntent, setView, addMessage, addToShortlist, removeFromShortlist } = useIntent();
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [isRefining, setIsRefining] = useState(false);

  useEffect(() => {
    if (state.currentIntent && state.matches.length === 0) {
      fetchMatches();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMatches = async () => {
    if (!state.currentIntent) return;
    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: state.currentIntent, limit: 10 }),
      });
      const data = await res.json();
      setMatches(data.results);
      setView("results");
    } catch (error) {
      console.error("Failed to fetch matches:", error);
    }
  };

  const handleRefine = useCallback(async (refinement: string) => {
    if (!state.currentIntent) return;
    setIsRefining(true);
    addMessage({ role: "user", content: refinement });

    try {
      const res = await fetch("/api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentIntent: state.currentIntent, refinement }),
      });
      const data = await res.json();
      if (data.intent) {
        setIntent(data.intent);
        setMatches(data.results);
        addMessage({
          role: "agent",
          content: `Updated! Found ${data.total} matches with your refinement.`,
        });
      }
    } catch (error) {
      console.error("Refine error:", error);
    } finally {
      setIsRefining(false);
    }
  }, [state.currentIntent, addMessage, setIntent, setMatches]);

  const handleShortlist = (id: string) => {
    if (state.shortlist.includes(id)) {
      removeFromShortlist(id);
    } else {
      addToShortlist(id);
    }
  };

  if (!state.currentIntent) {
    return (
      <MobileShell>
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-stone">No intent found. Start from the landing page.</p>
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <PageHeader
        title="Matches"
        showBack
        right={
          <button
            onClick={() => setViewMode(viewMode === "list" ? "map" : "list")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream text-xs font-medium text-charcoal"
            aria-label={`Switch to ${viewMode === "list" ? "map" : "list"} view`}
          >
            {viewMode === "list" ? <MapIcon className="h-3.5 w-3.5" /> : <List className="h-3.5 w-3.5" />}
            {viewMode === "list" ? "Map" : "List"}
          </button>
        }
      />

      <div className="px-4 py-3 space-y-4">
        <IntentCard intent={state.currentIntent} confidence={state.confidence} compact />
        <RefinementChips intent={state.currentIntent} onRefine={handleRefine} />

        {isRefining && (
          <div className="flex items-center gap-2 text-sm text-stone">
            <Loader2 className="h-4 w-4 animate-spin" />
            Refining matches...
          </div>
        )}

        <AnimatePresence mode="wait">
          {viewMode === "list" ? (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {state.matches.length > 0 ? (
                state.matches.map((result, i) => (
                  <ListingCard
                    key={result.entity.id}
                    result={result}
                    index={i}
                    onShortlist={handleShortlist}
                    isShortlisted={state.shortlist.includes(result.entity.id)}
                  />
                ))
              ) : (
                <div className="text-center py-12 text-stone">
                  <p className="text-lg mb-2">No matches found</p>
                  <p className="text-sm">Try broadening your search</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ZoneMap results={state.matches} height="400px" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="sticky bottom-20 px-4 py-3 bg-gradient-to-t from-background via-background to-transparent">
        <ChatInput
          onSend={handleRefine}
          placeholder="Refine your search..."
          disabled={isRefining}
        />
      </div>
    </MobileShell>
  );
}
