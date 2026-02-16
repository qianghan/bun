import { NextResponse } from "next/server";
import { createAgentClient } from "@/kernel/agent/client";
import { ANALYZE_PROPERTY_SYSTEM_PROMPT } from "@/domains/accommodation/prompts/analyze-property";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const client = createAgentClient();
    const result = await client.parse(
      body,
      "analyze-property",
      ANALYZE_PROPERTY_SYSTEM_PROMPT
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json({ error: "Failed to generate listing" }, { status: 500 });
  }
}
