"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Train, MapPin, Trophy, UtensilsCrossed, Home } from "lucide-react";
import type { MatchDayPlan, TimelineEvent } from "@/domains/accommodation/skills/generate-plan";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const EVENT_ICONS: Record<TimelineEvent["type"], typeof Clock> = {
  departure: Home,
  transit: Train,
  arrival: MapPin,
  event: Trophy,
  dining: UtensilsCrossed,
  return: Home,
};

const EVENT_COLORS: Record<TimelineEvent["type"], string> = {
  departure: "text-sage",
  transit: "text-stone",
  arrival: "text-moss",
  event: "text-terracotta",
  dining: "text-copper",
  return: "text-sage",
};

interface MatchDayPlanProps {
  plans: MatchDayPlan[];
}

export function MatchDayPlanView({ plans }: MatchDayPlanProps) {
  const [activeTab, setActiveTab] = useState(0);

  if (plans.length === 0) return null;
  const plan = plans[activeTab];

  return (
    <div className="rounded-xl border border-sand bg-white p-4 space-y-4">
      <h3 className="text-sm font-semibold text-charcoal">Match-Day Plan</h3>

      {/* Tab selector */}
      {plans.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {plans.map((p, i) => (
            <button
              key={p.matchId}
              onClick={() => setActiveTab(i)}
              className={cn(
                "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                i === activeTab
                  ? "bg-moss text-white"
                  : "bg-cream text-charcoal-light hover:bg-sand"
              )}
            >
              {formatDate(p.match.date)} · {p.match.teamA} vs {p.match.teamB}
            </button>
          ))}
        </div>
      )}

      {/* Summary */}
      <p className="text-xs text-stone">{plan.summary}</p>

      {/* Timeline */}
      <div className="relative pl-6 space-y-0">
        {/* Vertical line */}
        <div className="absolute left-[11px] top-2 bottom-2 w-px bg-sand" />

        {plan.timeline.map((event, i) => {
          const Icon = EVENT_ICONS[event.type];
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="relative flex gap-3 py-2.5"
            >
              {/* Dot */}
              <div
                className={cn(
                  "absolute -left-6 top-3 w-[22px] h-[22px] rounded-full border-2 border-white bg-cream flex items-center justify-center",
                  EVENT_COLORS[event.type]
                )}
              >
                <Icon className="h-3 w-3" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-mono font-semibold text-charcoal">{event.time}</span>
                  <span className="text-xs font-medium text-charcoal">{event.label}</span>
                </div>
                {event.detail && (
                  <p className="text-[11px] text-stone mt-0.5">{event.detail}</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
