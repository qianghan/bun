"use client";

import { cn } from "@/lib/utils";

interface MatchScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

export function MatchScoreBadge({ score, size = "sm" }: MatchScoreBadgeProps) {
  const color =
    score >= 75 ? "bg-moss text-white" : score >= 50 ? "bg-terracotta-light text-white" : "bg-stone text-white";

  const sizeClasses = {
    sm: "w-9 h-9 text-xs",
    md: "w-12 h-12 text-sm",
    lg: "w-16 h-16 text-lg",
  };

  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center font-bold shadow-sm",
        color,
        sizeClasses[size]
      )}
      aria-label={`${score}% match`}
    >
      {score}%
    </div>
  );
}
