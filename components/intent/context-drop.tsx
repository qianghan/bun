"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const PLACEHOLDER_EXAMPLES = [
  "4 Aussies for the group stage games...",
  "Couple looking for a walkable place near BC Place...",
  "Budget-friendly spot for 3 friends, close to transit...",
  "Luxury 2BR for Argentina vs Peru, June 18...",
  "Family of 5, somewhere safe with a kitchen...",
  "Solo traveler, brewery district, under $120/night...",
];

const SUGGESTION_CHIPS = [
  "Canada games",
  "Budget friendly",
  "Walk to stadium",
  "Group of 4",
  "Downtown",
  "With parking",
];

interface ContextDropProps {
  onSubmit: (input: string) => void;
  isLoading?: boolean;
}

export function ContextDrop({ onSubmit, isLoading }: ContextDropProps) {
  const [input, setInput] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % PLACEHOLDER_EXAMPLES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = useCallback(() => {
    if (!input.trim() || isLoading) return;
    onSubmit(input.trim());
  }, [input, isLoading, onSubmit]);

  const handleChipClick = (chip: string) => {
    const newInput = input ? `${input}, ${chip.toLowerCase()}` : chip;
    setInput(newInput);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={PLACEHOLDER_EXAMPLES[placeholderIndex]}
          className={cn(
            "w-full min-h-[120px] p-4 pr-14 rounded-xl border-2 border-sand bg-white",
            "text-charcoal placeholder:text-stone/60 resize-none",
            "focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/20",
            "transition-all duration-200",
            "text-base leading-relaxed"
          )}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          aria-label="Describe your ideal World Cup stay"
          disabled={isLoading}
        />
        <button
          onClick={handleSubmit}
          disabled={!input.trim() || isLoading}
          className={cn(
            "absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all",
            input.trim() && !isLoading
              ? "bg-moss text-white hover:bg-moss/90 shadow-md"
              : "bg-sand text-stone"
          )}
          aria-label="Submit your request"
        >
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="h-4 w-4" />
            </motion.div>
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {!isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-wrap gap-2"
          >
            {SUGGESTION_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => handleChipClick(chip)}
                className="px-3 py-1.5 rounded-full text-sm bg-cream text-charcoal-light hover:bg-sand transition-colors border border-sand"
              >
                {chip}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 text-sm text-stone"
        >
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-sage"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>
          Understanding your needs...
        </motion.div>
      )}
    </div>
  );
}
