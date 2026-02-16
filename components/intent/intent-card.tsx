"use client";

import { motion } from "framer-motion";
import { Calendar, Users, DollarSign, MapPin, Trophy, Zap } from "lucide-react";
import type { GuestIntent } from "@/domains/accommodation/schema";
import { MATCHES, NEIGHBORHOODS } from "@/domains/accommodation/seed/data";
import { formatCurrency, formatDateRange } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface IntentCardProps {
  intent: GuestIntent;
  confidence: number;
  compact?: boolean;
  onFindMatches?: () => void;
  className?: string;
}

export function IntentCard({ intent, confidence, compact, onFindMatches, className }: IntentCardProps) {
  const targetMatchNames = intent.targetMatches
    .map((id) => MATCHES.find((m) => m.id === id))
    .filter(Boolean)
    .map((m) => `${m!.teamA} vs ${m!.teamB}`);

  const neighborhoodNames = intent.preferredNeighborhoods
    .map((id) => NEIGHBORHOODS.find((n) => n.id === id))
    .filter(Boolean)
    .map((n) => n!.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className={cn(
        "rounded-xl border border-sand bg-white p-4 space-y-3",
        className
      )}
    >
      {!compact && (
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-charcoal">Your Intent</h3>
          <div className="flex items-center gap-1.5">
            <div
              className={cn(
                "h-2 w-2 rounded-full",
                confidence >= 70 ? "bg-sage" : confidence >= 40 ? "bg-terracotta-light" : "bg-stone"
              )}
            />
            <span className="text-xs text-stone">{confidence}% confidence</span>
          </div>
        </div>
      )}

      <div className={cn("grid gap-2", compact ? "grid-cols-2" : "grid-cols-1")}>
        {/* Guests */}
        <IntentField
          icon={<Users className="h-3.5 w-3.5" />}
          label="Guests"
          value={`${intent.guestCount} ${intent.guestCount === 1 ? "guest" : "guests"}`}
        />

        {/* Dates */}
        {intent.dateRange && (
          <IntentField
            icon={<Calendar className="h-3.5 w-3.5" />}
            label="Dates"
            value={formatDateRange(intent.dateRange.checkIn, intent.dateRange.checkOut)}
          />
        )}

        {/* Budget */}
        {intent.budget && (
          <IntentField
            icon={<DollarSign className="h-3.5 w-3.5" />}
            label="Budget"
            value={`${formatCurrency(intent.budget.min)} — ${formatCurrency(intent.budget.max)}/night`}
          />
        )}

        {/* Matches */}
        {targetMatchNames.length > 0 && (
          <IntentField
            icon={<Trophy className="h-3.5 w-3.5" />}
            label="Matches"
            value={targetMatchNames.join(", ")}
          />
        )}

        {/* Neighborhoods */}
        {neighborhoodNames.length > 0 && (
          <IntentField
            icon={<MapPin className="h-3.5 w-3.5" />}
            label="Area"
            value={neighborhoodNames.join(", ")}
          />
        )}

        {/* Team */}
        {intent.teamAffiliation && !compact && (
          <IntentField
            icon={<Zap className="h-3.5 w-3.5" />}
            label="Supporting"
            value={intent.teamAffiliation}
          />
        )}
      </div>

      {/* Priorities */}
      {intent.priorities.length > 0 && !compact && (
        <div className="flex flex-wrap gap-1.5">
          {intent.priorities.map((p) => (
            <span
              key={p}
              className="px-2 py-0.5 text-xs rounded-full bg-sage/10 text-moss font-medium"
            >
              {p}
            </span>
          ))}
        </div>
      )}

      {onFindMatches && (
        <button
          onClick={onFindMatches}
          className="w-full py-2.5 rounded-lg bg-moss text-white font-medium text-sm hover:bg-moss/90 transition-colors flex items-center justify-center gap-2"
        >
          Find matches
          <span aria-hidden>→</span>
        </button>
      )}
    </motion.div>
  );
}

function IntentField({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <span className="text-sage mt-0.5 flex-shrink-0">{icon}</span>
      <div className="min-w-0">
        <span className="text-stone text-xs">{label}</span>
        <p className="text-charcoal font-medium truncate">{value}</p>
      </div>
    </div>
  );
}
