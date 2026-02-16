"use client";

import { BottomNav } from "./bottom-nav";

interface MobileShellProps {
  children: React.ReactNode;
  showNav?: boolean;
}

export function MobileShell({ children, showNav = true }: MobileShellProps) {
  return (
    <div className="relative mx-auto max-w-md min-h-dvh bg-background safe-area-top">
      <main className={cn("flex-1", showNav && "pb-20")}>{children}</main>
      {showNav && <BottomNav />}
    </div>
  );
}

import { cn } from "@/lib/utils";
