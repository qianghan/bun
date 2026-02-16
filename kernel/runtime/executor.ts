interface ExecutorOptions {
  timeoutMs: number;
  retries: number;
}

export class SkillExecutor {
  private options: ExecutorOptions;

  constructor(mode: "mock" | "real" = "mock") {
    this.options = {
      timeoutMs: mode === "mock" ? 5000 : 30000,
      retries: 1,
    };
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.options.retries; attempt++) {
      try {
        const result = await Promise.race([
          fn(),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("Skill execution timed out")), this.options.timeoutMs)
          ),
        ]);
        return result;
      } catch (error) {
        lastError = error as Error;
        if (attempt < this.options.retries) {
          await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
        }
      }
    }

    throw lastError || new Error("Skill execution failed");
  }
}
