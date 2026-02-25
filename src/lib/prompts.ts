import type { SummaryMode } from "@/types";

export const PROMPTS: Record<SummaryMode, string> = {
  oneline: "다음 스크립트를 핵심만 담아 1~2문장으로 요약해줘. 한국어로.",
  chapters:
    "다음 스크립트를 챕터별로 나눠 타임스탬프와 함께 목차형으로 요약해줘. 한국어로.",
  insights:
    "다음 스크립트에서 핵심 주장, 인용구, 결론을 bullet로 추출해줘. 한국어로.",
};

export const MODE_LABELS: Record<SummaryMode, string> = {
  oneline: "📋 한줄 요약",
  chapters: "📝 목차형 요약",
  insights: "💡 인사이트 추출",
};

export const MODE_DESCRIPTIONS: Record<SummaryMode, string> = {
  oneline: "영상 핵심을 1~2문장으로 압축",
  chapters: "챕터별 타임스탬프 + 핵심 내용",
  insights: "핵심 주장 · 인용구 · 결론 bullet",
};

export const MAX_TRANSCRIPT_CHARS = 15000;

export function buildSummaryPrompt(transcript: string, mode: SummaryMode): string {
  const trimmed = transcript.slice(0, MAX_TRANSCRIPT_CHARS);
  const truncated = transcript.length > MAX_TRANSCRIPT_CHARS;

  return `${PROMPTS[mode]}\n\n${truncated ? "[앞 부분 스크립트만 사용됨]\n\n" : ""}스크립트:\n${trimmed}`;
}
