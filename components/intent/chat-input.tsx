"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  placeholder?: string;
  suggestions?: string[];
  disabled?: boolean;
}

export function ChatInput({ onSend, placeholder = "Refine your search...", suggestions, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");

  const handleSend = () => {
    if (!value.trim() || disabled) return;
    onSend(value.trim());
    setValue("");
  };

  return (
    <div className="space-y-2">
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => onSend(s)}
              className="px-2.5 py-1 rounded-full text-xs bg-sage/10 text-moss hover:bg-sage/20 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            "flex-1 px-4 py-2.5 rounded-full border border-sand bg-white text-sm",
            "focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/20",
            "placeholder:text-stone/50"
          )}
          aria-label="Chat message"
        />
        <button
          onClick={handleSend}
          disabled={!value.trim() || disabled}
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center transition-colors flex-shrink-0",
            value.trim() && !disabled
              ? "bg-moss text-white hover:bg-moss/90"
              : "bg-sand text-stone"
          )}
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
