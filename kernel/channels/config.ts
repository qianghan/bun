export interface ChannelConfig {
  telegram: {
    botToken: string;
    webhookSecret: string;
  };
  whatsapp: {
    phoneNumberId: string;
    accessToken: string;
    verifyToken: string;
  };
  baseUrl: string;
}

export function getChannelConfig(): ChannelConfig {
  return {
    telegram: {
      botToken: process.env.TELEGRAM_BOT_TOKEN || "",
      webhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET || "",
    },
    whatsapp: {
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
      verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || "",
    },
    baseUrl: process.env.CHANNEL_BASE_URL || "",
  };
}
