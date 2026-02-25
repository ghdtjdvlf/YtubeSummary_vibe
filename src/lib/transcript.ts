// transcript.ts
// 자막 추출 로직
// 1순위: /api/transcript 엔드포인트 (서버사이드에서 mcp-youtube 또는 youtube-transcript 사용)
// 이 파일은 API 라우트에서 사용하는 서버사이드 유틸리티

export interface TranscriptSegment {
  text: string;
  start?: number;
  duration?: number;
}

export function formatTranscript(segments: TranscriptSegment[]): string {
  return segments.map((s) => s.text).join(" ").replace(/\s+/g, " ").trim();
}

// youtube-transcript npm 패키지 기반 추출 (폴백용)
export async function fetchTranscriptFallback(videoId: string): Promise<string> {
  // youtube-transcript API 형식으로 직접 요청
  const url = `https://www.youtube.com/watch?v=${videoId}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
    },
  });

  if (!res.ok) {
    throw new Error("YouTube 페이지 접근 실패");
  }

  const html = await res.text();

  // 자막 트랙 URL 파싱
  const captionMatch = html.match(/"captionTracks":\[(\{.*?\})\]/);
  if (!captionMatch) {
    throw new Error("자막을 찾을 수 없습니다");
  }

  const captionData = JSON.parse(`[${captionMatch[1]}]`) as Array<{
    baseUrl?: string;
    languageCode?: string;
  }>;

  // 한국어 자막 우선, 없으면 첫 번째
  const koTrack = captionData.find((t) => t.languageCode === "ko");
  const track = koTrack ?? captionData[0];

  if (!track?.baseUrl) {
    throw new Error("자막 트랙을 찾을 수 없습니다");
  }

  const captionRes = await fetch(track.baseUrl);
  const captionXml = await captionRes.text();

  // XML에서 텍스트 추출
  const textMatches = captionXml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g);
  const texts: string[] = [];
  for (const match of textMatches) {
    const text = match[1]
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (text) texts.push(text);
  }

  if (texts.length === 0) {
    throw new Error("자막 내용을 파싱할 수 없습니다");
  }

  return texts.join(" ");
}
