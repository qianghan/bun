"use client";

import { AlertCircle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-4 text-center bg-warm-white">
      <AlertCircle className="h-16 w-16 text-terracotta mb-4" />
      <h1 className="text-2xl font-bold text-charcoal mb-2">Something went wrong</h1>
      <p className="text-sm text-stone mb-6 max-w-[280px]">
        We encountered an unexpected error. Let&apos;s get you back on track.
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-moss text-white text-sm font-medium hover:bg-moss/90"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-sand text-sm text-charcoal hover:bg-cream"
        >
          <Home className="h-4 w-4" />
          Go Home
        </Link>
      </div>
    </div>
  );
}
