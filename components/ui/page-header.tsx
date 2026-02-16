"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  showBack?: boolean;
  className?: string;
  right?: React.ReactNode;
}

export function PageHeader({ title, showBack = false, className, right }: PageHeaderProps) {
  const router = useRouter();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex items-center justify-between h-14 px-4 bg-white/90 backdrop-blur-lg border-b border-border",
        className
      )}
    >
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center w-9 h-9 rounded-full hover:bg-cream transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5 text-charcoal" />
          </button>
        )}
        <h1 className="text-lg font-semibold text-charcoal truncate">{title}</h1>
      </div>
      {right && <div>{right}</div>}
    </header>
  );
}
