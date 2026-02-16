import { NextResponse } from "next/server";
import { createAgentClient } from "@/kernel/agent/client";
import type { GuestIntent } from "@/domains/accommodation/schema";
import { PARSE_INTENT_SYSTEM_PROMPT } from "@/domains/accommodation/prompts/parse-intent";

export async function POST(request: Request) {
  try {
    const { rawInput } = await request.json();

    if (!rawInput || typeof rawInput !== "string") {
      return NextResponse.json({ error: "rawInput is required" }, { status: 400 });
    }

    const client = createAgentClient();
    const result = await client.parse<string, GuestIntent>(
      rawInput,
      "parse-intent",
      PARSE_INTENT_SYSTEM_PROMPT
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Intent parse error:", error);
    return NextResponse.json({ error: "Failed to parse intent" }, { status: 500 });
  }
}
