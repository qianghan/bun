"use client";

import { motion } from "framer-motion";
import type { AgentMessage } from "@/kernel/schema/types";
import { cn } from "@/lib/utils";

interface ChatThreadProps {
  messages: AgentMessage[];
}

export function ChatThread({ messages }: ChatThreadProps) {
  if (messages.length === 0) {
    return (
      <div className="text-center py-8 text-stone text-sm">
        <p>No messages yet. Start a conversation!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((msg, i) => (
        <motion.div
          key={msg.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className={cn(
            "flex",
            msg.role === "user" ? "justify-end" : "justify-start"
          )}
        >
          <div
            className={cn(
              "max-w-[80%] px-3 py-2 rounded-xl text-sm",
              msg.role === "user"
                ? "bg-moss text-white rounded-br-sm"
                : "bg-cream text-charcoal rounded-bl-sm"
            )}
          >
            {msg.content}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
