"use client";

import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import type { EntityConfidence } from "@/kernel/schema/entity";
import { cn } from "@/lib/utils";

interface ConfidenceCardProps {
  confidence: EntityConfidence;
}

const levelIcons = {
  high: CheckCircle2,
  medium: AlertCircle,
  low: XCircle,
};

const levelColors = {
  high: "text-sage",
  medium: "text-terracotta-light",
  low: "text-stone",
};

const levelBg = {
  high: "bg-sage/10",
  medium: "bg-terracotta/10",
  low: "bg-stone/10",
};

export function ConfidenceCard({ confidence }: ConfidenceCardProps) {
  return (
    <div className="rounded-xl border border-sand bg-white p-4 space-y-4">
      <div className="flex items-center gap-3">
        {/* Animated score */}
        <motion.div
          className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg",
            confidence.overall === "high"
              ? "bg-moss text-white"
              : confidence.overall === "medium"
                ? "bg-terracotta-light text-white"
                : "bg-stone text-white"
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 15 }}
        >
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {confidence.score}%
          </motion.span>
        </motion.div>
        <div>
          <h3 className="text-sm font-semibold text-charcoal">Match Confidence</h3>
          <p className="text-xs text-stone">{confidence.summary}</p>
        </div>
      </div>

      {/* Signals */}
      <div className="space-y-2">
        {confidence.signals.map((signal, i) => {
          const Icon = levelIcons[signal.level];
          return (
            <motion.div
              key={signal.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i }}
              className={cn("flex items-start gap-2.5 p-2 rounded-lg", levelBg[signal.level])}
            >
              <Icon className={cn("h-4 w-4 mt-0.5 flex-shrink-0", levelColors[signal.level])} />
              <div>
                <p className="text-xs font-medium text-charcoal">{signal.label}</p>
                <p className="text-[11px] text-stone">{signal.detail}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
