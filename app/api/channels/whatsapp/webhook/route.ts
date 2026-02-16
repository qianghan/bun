import { NextResponse } from "next/server";
import { WhatsAppProvider } from "@/kernel/channels/providers/whatsapp";
import { ChannelSessionStore } from "@/kernel/channels/session";
import { ChannelOrchestrator } from "@/kernel/channels/orchestrator";
import { AccommodationActionHandler } from "@/domains/accommodation/channels/handler";

// Module-scoped singleton — persists across requests in same process
const provider = new WhatsAppProvider();
const sessionStore = new ChannelSessionStore();
const handler = new AccommodationActionHandler();
const orchestrator = new ChannelOrchestrator(provider, sessionStore, handler);

// GET: Meta verification challenge
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const challenge = provider.verifyChallenge(searchParams);

  if (challenge) {
    return new Response(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

// POST: Incoming messages
export async function POST(request: Request) {
  const body = await request.json();
  const headers = request.headers;
  const message = provider.parseWebhook(body, headers);

  if (message) {
    // Fire-and-forget — don't block the response
    orchestrator.processMessage(message).catch((error) => {
      console.error("[whatsapp webhook] Error processing message:", error);
    });
  }

  // Always return 200 to acknowledge receipt
  return NextResponse.json({ ok: true });
}
