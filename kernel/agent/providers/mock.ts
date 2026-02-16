import type { LLMProvider } from "../provider";

export class MockProvider implements LLMProvider {
  name = "mock" as const;

  async chat(_systemPrompt: string, _userMessage: string): Promise<string> {
    // Mock provider doesn't go through LLM chat — skills handle everything directly.
    // This is only called if someone explicitly routes a raw chat through mock.
    throw new Error("MockProvider.chat() should not be called directly. Use mock skills instead.");
  }
}
