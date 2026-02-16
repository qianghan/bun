import { NextResponse } from "next/server";
import { getChannelConfig } from "@/kernel/channels/config";

export async function POST() {
  const config = getChannelConfig();

  const results: Record<string, unknown> = {};

  // Register Telegram webhook
  if (config.telegram.botToken) {
    try {
      const webhookUrl = `${config.baseUrl}/api/channels/telegram/webhook`;
      const res = await fetch(
        `https://api.telegram.org/bot${config.telegram.botToken}/setWebhook`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: webhookUrl,
            secret_token: config.telegram.webhookSecret,
            allowed_updates: ["message", "callback_query"],
          }),
        }
      );
      const data = await res.json();
      results.telegram = { success: data.ok, webhookUrl, detail: data.description };
    } catch (error) {
      results.telegram = { success: false, error: String(error) };
    }
  } else {
    results.telegram = { success: false, error: "TELEGRAM_BOT_TOKEN not configured" };
  }

  // WhatsApp: manual setup instructions
  results.whatsapp = {
    note: "WhatsApp webhooks must be configured manually in the Meta Developer Console.",
    webhookUrl: config.whatsapp.phoneNumberId
      ? `${config.baseUrl}/api/channels/whatsapp/webhook`
      : "WHATSAPP_PHONE_NUMBER_ID not configured",
    verifyToken: config.whatsapp.verifyToken || "WHATSAPP_VERIFY_TOKEN not configured",
    steps: [
      "1. Go to Meta Developer Console > Your App > WhatsApp > Configuration",
      "2. Set Callback URL to the webhookUrl above",
      "3. Set Verify Token to the verifyToken above",
      "4. Subscribe to 'messages' webhook field",
    ],
  };

  return NextResponse.json(results);
}
