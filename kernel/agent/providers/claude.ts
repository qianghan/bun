import type { LLMProvider } from "../provider";

export class ClaudeProvider implements LLMProvider {
  name = "claude" as const;
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model = "claude-sonnet-4-5-20250929") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async chat(systemPrompt: string, userMessage: string): Promise<string> {
    const url = "https://api.anthropic.com/v1/messages";

    const body = {
      model: this.model,
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Claude API error (${res.status}): ${errText}`);
    }

    const data = await res.json();

    const text = data?.content?.[0]?.text;
    if (!text) {
      throw new Error("Claude returned empty response");
    }

    return text;
  }
}
