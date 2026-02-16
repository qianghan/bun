"use client";

import { MobileShell } from "@/components/ui/mobile-shell";
import { PageHeader } from "@/components/ui/page-header";
import { ChatThread } from "@/components/intent/chat-thread";
import { ChatInput } from "@/components/intent/chat-input";
import { useIntent } from "@/lib/intent-context";

export default function ChatPage() {
  const { state, addMessage } = useIntent();

  const handleSend = (message: string) => {
    addMessage({ role: "user", content: message });
    // Mock agent response
    setTimeout(() => {
      addMessage({
        role: "agent",
        content: "I'm still learning! For now, try using the search on the Explore tab to find your perfect World Cup stay.",
      });
    }, 800);
  };

  return (
    <MobileShell>
      <PageHeader title="Chat" />

      <div className="flex flex-col h-[calc(100dvh-8rem)]">
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <ChatThread messages={state.conversation} />
        </div>

        <div className="px-4 py-3 border-t border-sand">
          <ChatInput
            onSend={handleSend}
            placeholder="Ask me anything about your stay..."
            suggestions={["Show me budget options", "Best area for nightlife", "Family-friendly stays"]}
          />
        </div>
      </div>
    </MobileShell>
  );
}
