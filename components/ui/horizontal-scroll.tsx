"use client";

import { cn } from "@/lib/utils";

interface HorizontalScrollProps {
  children: React.ReactNode;
  className?: string;
  showFade?: boolean;
}

export function HorizontalScroll({ children, className, showFade = true }: HorizontalScrollProps) {
  return (
    <div className="relative">
      <div
        className={cn(
          "flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none",
          "px-4 -mx-4",
          className
        )}
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {children}
      </div>
      {showFade && (
        <>
          <div className="absolute top-0 left-0 w-4 h-full bg-gradient-to-r from-background to-transparent pointer-events-none" />
          <div className="absolute top-0 right-0 w-4 h-full bg-gradient-to-l from-background to-transparent pointer-events-none" />
        </>
      )}
    </div>
  );
}
