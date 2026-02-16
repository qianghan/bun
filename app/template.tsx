"use client";

import { IntentProvider } from "@/lib/intent-context";
import { PageTransition } from "@/components/ui/page-transition";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <IntentProvider>
      <PageTransition>{children}</PageTransition>
    </IntentProvider>
  );
}
