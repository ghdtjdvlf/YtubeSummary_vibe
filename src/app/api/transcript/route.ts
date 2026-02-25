import { NextRequest, NextResponse } from "next/server";
import { fetchVideoMetadata, parseVideoId } from "@/lib/youtube";
import { fetchTranscriptFallback } from "@/lib/transcript";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { url?: string };
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: "URL이 필요합니다" }, { status: 400 });
    }

    const videoId = parseVideoId(url);
    if (!videoId) {
      return NextResponse.json(
        { error: "올바른 YouTube URL이 아닙니다" },
        { status: 400 }
      );
    }

    const [metadata, transcript] = await Promise.all([
      fetchVideoMetadata(videoId),
      fetchTranscriptFallback(videoId),
    ]);

    return NextResponse.json({ transcript, metadata });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "자막을 찾을 수 없습니다";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
