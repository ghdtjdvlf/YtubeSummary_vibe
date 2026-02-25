import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { buildSummaryPrompt } from "@/lib/prompts";
import type { SummaryMode } from "@/types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { transcript?: string; mode?: SummaryMode };
    const { transcript, mode } = body;

    if (!transcript || !mode) {
      return new Response(
        JSON.stringify({ error: "transcript와 mode가 필요합니다" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const prompt = buildSummaryPrompt(transcript, mode);

    const stream = await anthropic.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(chunk.delta.text));
          }
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "요약 생성에 실패했습니다";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
