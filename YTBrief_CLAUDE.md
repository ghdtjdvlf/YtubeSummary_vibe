# YTBrief — CLAUDE.md

## MCP 설치
```bash
# YouTube 자막 추출 (yt-dlp 기반, API 키 불필요)
claude mcp add-json "mcp-youtube" '{"command":"npx","args":["-y","@anaisbetts/mcp-youtube"]}'

# 복잡한 로직 설계 시 단계별 추론
claude mcp add sequential-thinking -- npx -y @modelcontextprotocol/server-sequential-thinking
```
> yt-dlp 사전 설치 필요: `brew install yt-dlp` (Mac) / `winget install yt-dlp` (Windows)

## 패키지 설치
```bash
npm install ai @anthropic-ai/sdk framer-motion
npm install lucide-react clsx tailwind-merge
npm install -D typescript @types/react @types/node
```

## 프로젝트 구조
```
src/
├── app/
│   ├── page.tsx          # 메인 입력 화면
│   ├── api/
│   │   ├── transcript/   # 자막 추출 엔드포인트
│   │   └── summarize/    # Claude API 요약 엔드포인트 (스트리밍)
├── components/
│   ├── UrlInput.tsx      # URL 입력 + 모드 선택
│   ├── SummaryResult.tsx # 요약 결과 + 스크립트 토글
│   └── HistoryCard.tsx   # 최근 요약 히스토리
├── lib/
│   ├── youtube.ts        # video_id 파싱, 메타데이터 추출
│   ├── transcript.ts     # mcp-youtube 호출 + 폴백 로직
│   └── prompts.ts        # 요약 모드별 프롬프트 정의
└── types/index.ts
```

## 핵심 로직 규칙

### 자막 추출 순서 (폴백 필수)
```ts
// 1순위: mcp-youtube (yt-dlp 기반)
// 2순위: youtube-transcript-api Python 서버 호출
// 둘 다 실패 → "자막을 찾을 수 없습니다" 안내
```

### 요약 모드별 프롬프트 (`lib/prompts.ts`에 정의)
```ts
const PROMPTS = {
  oneline: "다음 스크립트를 핵심만 담아 1~2문장으로 요약해줘. 한국어로.",
  chapters: "다음 스크립트를 챕터별로 나눠 타임스탬프와 함께 목차형으로 요약해줘. 한국어로.",
  insights: "다음 스크립트에서 핵심 주장, 인용구, 결론을 bullet로 추출해줘. 한국어로.",
}
```

### Claude API 스트리밍 필수
```ts
// 요약은 반드시 스트리밍으로 — 긴 영상일수록 UX 차이 큼
const stream = await anthropic.messages.stream({ model: "claude-sonnet-4-6", ... })
for await (const chunk of stream) { /* 실시간 렌더링 */ }
```

### 긴 영상 처리 (1시간 이상)
```ts
// 토큰 초과 방지: 스크립트 앞 30분 분량만 사용
// 약 ~15,000자 초과 시 청크 분할 후 순차 요약
const MAX_CHARS = 15000
const trimmed = transcript.slice(0, MAX_CHARS)
```

## 애니메이션 규칙 (Liquid News KR과 동일)
```ts
const liquidSpring = { type: "spring", bounce: 0.4, duration: 0.6 }
// 결과 카드 등장: initial opacity:0 scale:0.96 → animate opacity:1 scale:1
```

## 코드 규칙
- TypeScript strict, `any` 금지
- API 라우트에서 직접 렌더링 로직 작성 금지 → `lib/`로 분리
- 로컬스토리지 히스토리는 최대 10개, 초과 시 오래된 것부터 삭제

## 첫 작업 순서
1. `src/lib/youtube.ts` — video_id 파싱
2. `src/lib/transcript.ts` — mcp-youtube 연동 + 폴백
3. `src/lib/prompts.ts` — 3종 프롬프트 정의
4. `src/app/api/summarize/route.ts` — Claude 스트리밍 라우트
5. `src/components/UrlInput.tsx` + `SummaryResult.tsx`
6. `src/app/page.tsx` — 조립
