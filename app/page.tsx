"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, Shield, MapPin, Zap } from "lucide-react";
import { MobileShell } from "@/components/ui/mobile-shell";
import { ContextDrop } from "@/components/intent/context-drop";
import { MatchTicker } from "@/components/explore/match-ticker";
import { useIntent } from "@/lib/intent-context";
import { useState } from "react";

export default function LandingPage() {
  const router = useRouter();
  const { setRawInput, setIntent, setView, setConfidence, addMessage } = useIntent();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (input: string) => {
    setIsLoading(true);
    setRawInput(input);
    setView("parsing");

    addMessage({ role: "user", content: input });

    try {
      const res = await fetch("/api/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawInput: input }),
      });

      const result = await res.json();

      if (result.data) {
        setIntent(result.data);
        setConfidence(result.confidence);
        addMessage({
          role: "agent",
          content: `Got it! I found ${Object.values(result.data).filter(Boolean).length} key details from your request. ${result.suggestedRefinements.length > 0 ? `I could also use: ${result.suggestedRefinements.join(", ")}` : "Let me find the best matches."}`,
        });
        router.push("/results");
      }
    } catch (error) {
      console.error("Failed to parse intent:", error);
      addMessage({ role: "agent", content: "Sorry, I had trouble understanding that. Could you try again?" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MobileShell>
      <div className="gradient-hero min-h-dvh">
        {/* Hero */}
        <div className="px-4 pt-12 pb-6 space-y-2 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl font-bold text-charcoal tracking-tight">
              IntentOS
            </h1>
            <p className="text-sm text-stone mt-1">Agent-native marketplace</p>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-base text-charcoal-light leading-relaxed max-w-[280px] mx-auto"
          >
            Tell us about your World Cup 2026 Vancouver stay. Our agent does the rest.
          </motion.p>
        </div>

        {/* Context Drop */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="px-4 pb-6"
        >
          <ContextDrop onSubmit={handleSubmit} isLoading={isLoading} />
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="px-4 pb-6"
        >
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Sparkles, title: "AI-Matched", desc: "Personalized to your needs" },
              { icon: Shield, title: "Confidence", desc: "Transparent match signals" },
              { icon: MapPin, title: "Transit-Aware", desc: "Stadium routes included" },
              { icon: Zap, title: "Match-Day Plans", desc: "Departure to return" },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="p-3 rounded-xl bg-white/70 backdrop-blur border border-sand/50"
              >
                <Icon className="h-5 w-5 text-moss mb-1.5" />
                <p className="text-xs font-semibold text-charcoal">{title}</p>
                <p className="text-[10px] text-stone leading-tight">{desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Match Ticker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="px-4 pb-24"
        >
          <MatchTicker />
        </motion.div>
      </div>
    </MobileShell>
  );
}
