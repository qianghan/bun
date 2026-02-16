"use client";

import { useState } from "react";
import { MATCHES } from "@/domains/accommodation/seed/data";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  value: { checkIn: string; checkOut: string } | null;
  onChange: (range: { checkIn: string; checkOut: string }) => void;
}

export function DatePicker({ value, onChange }: DatePickerProps) {
  const [selecting, setSelecting] = useState<"checkIn" | "checkOut">("checkIn");

  // Generate June-July 2026 days
  const days: { date: string; label: string; isMatchDay: boolean; matchLabel?: string }[] = [];
  for (let month = 6; month <= 7; month++) {
    const daysInMonth = month === 6 ? 30 : 31;
    const maxDay = month === 7 ? 10 : daysInMonth;
    for (let day = month === 6 ? 10 : 1; day <= maxDay; day++) {
      const dateStr = `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const match = MATCHES.find((m) => m.date === dateStr);
      days.push({
        date: dateStr,
        label: String(day),
        isMatchDay: !!match,
        matchLabel: match ? `${match.teamA} vs ${match.teamB}` : undefined,
      });
    }
  }

  const handleDayClick = (date: string) => {
    if (selecting === "checkIn") {
      onChange({ checkIn: date, checkOut: value?.checkOut || date });
      setSelecting("checkOut");
    } else {
      onChange({ checkIn: value?.checkIn || date, checkOut: date });
      setSelecting("checkIn");
    }
  };

  const isInRange = (date: string) => {
    if (!value?.checkIn || !value?.checkOut) return false;
    return date >= value.checkIn && date <= value.checkOut;
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-4 text-sm">
        <button
          onClick={() => setSelecting("checkIn")}
          className={cn(
            "px-3 py-1 rounded-md border",
            selecting === "checkIn" ? "border-sage bg-sage/10" : "border-sand"
          )}
        >
          Check-in: {value?.checkIn || "—"}
        </button>
        <button
          onClick={() => setSelecting("checkOut")}
          className={cn(
            "px-3 py-1 rounded-md border",
            selecting === "checkOut" ? "border-sage bg-sage/10" : "border-sand"
          )}
        >
          Check-out: {value?.checkOut || "—"}
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="py-1 text-stone font-medium">{d}</div>
        ))}
        {/* Offset for first day of range */}
        {Array.from({ length: new Date("2026-06-10T00:00:00").getDay() }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {days.map(({ date, label, isMatchDay, matchLabel }) => (
          <button
            key={date}
            onClick={() => handleDayClick(date)}
            className={cn(
              "relative py-1.5 rounded-md transition-colors min-h-[32px]",
              isInRange(date) ? "bg-sage/20 text-moss" : "hover:bg-cream",
              date === value?.checkIn && "bg-moss text-white rounded-r-none",
              date === value?.checkOut && "bg-moss text-white rounded-l-none",
              isMatchDay && "font-bold"
            )}
            title={matchLabel}
            aria-label={`${date}${matchLabel ? ` - ${matchLabel}` : ""}`}
          >
            {label}
            {isMatchDay && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-terracotta" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
