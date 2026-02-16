import { NextResponse } from "next/server";
import { TelegramProvider } from "@/kernel/channels/providers/telegram";
import { ChannelSessionStore } from "@/kernel/channels/session";
import { ChannelOrchestrator } from "@/kernel/channels/orchestrator";
import { AccommodationActionHandler } from "@/domains/accommodation/channels/handler";

// Module-scoped singleton — persists across requests in same process
const provider = new TelegramProvider();
const sessionStore = new ChannelSessionStore();
const handler = new AccommodationActionHandler();
const orchestrator = new ChannelOrchestrator(provider, sessionStore, handler);

export async function POST(request: Request) {
  const headers = request.headers;

  // Verify webhook secret
  if (!provider.verifyWebhook(null, headers)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const message = provider.parseWebhook(body, headers);

  if (message) {
    // Fire-and-forget — don't block the response
    orchestrator.processMessage(message).catch((error) => {
      console.error("[telegram webhook] Error processing message:", error);
    });
  }

  // Always return 200 to prevent Telegram retries
  return NextResponse.json({ ok: true });
}
