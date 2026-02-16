import type { LLMProvider } from "../provider";

export class KimiProvider implements LLMProvider {
  name = "kimi" as const;
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model = "moonshot-v1-8k") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async chat(systemPrompt: string, userMessage: string): Promise<string> {
    const url = "https://api.moonshot.cn/v1/chat/completions";

    const body = {
      model: this.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      temperature: 0.4,
      max_tokens: 2048,
      response_format: { type: "json_object" },
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Kimi API error (${res.status}): ${errText}`);
    }

    const data = await res.json();

    const text = data?.choices?.[0]?.message?.content;
    if (!text) {
      throw new Error("Kimi returned empty response");
    }

    return text;
  }
}
