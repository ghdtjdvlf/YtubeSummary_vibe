# YTBrief — YouTube 요약 사이트 PRD v1.0

> YouTube 링크를 넣으면 AI가 영상을 요약해주는 웹 서비스

---

## 1. 제품 개요

| 항목 | 내용 |
|------|------|
| 서비스명 | YTBrief |
| 핵심 기능 | YouTube URL 입력 → 자막 추출 → AI 요약 |
| 플랫폼 | 웹 (모바일 대응) |
| 기술 스택 | Next.js · Claude API · youtube-transcript-mcp · yt-dlp |

---

## 2. 핵심 기능

### 입력
- YouTube URL 붙여넣기 (youtube.com/watch, youtu.be 단축 URL 모두 지원)
- 언어 선택 (한국어 요약 기본값)

### 요약 출력 형식 3가지
| 모드 | 설명 |
|------|------|
| 📋 한줄 요약 | 영상 핵심을 1~2문장으로 압축 |
| 📝 목차형 요약 | 챕터별 타임스탬프 + 핵심 내용 |
| 💡 인사이트 추출 | 핵심 주장 · 인용구 · 결론 bullet |

### 부가 기능
- 전체 스크립트 보기 (접기/펼치기)
- 요약 복사 버튼
- 최근 요약 히스토리 (로컬스토리지)

---

## 3. API & 도구 선택

### 자막 추출: `@anaisbetts/mcp-youtube` (MCP)
```bash
claude mcp add-json "mcp-youtube" '{"command":"npx","args":["-y","@anaisbetts/mcp-youtube"]}'
```
- yt-dlp 기반, API 키 불필요, 자동자막·수동자막 모두 지원
- Claude Code에서 직접 `get_transcript` 호출 가능
- **폴백**: `youtube-transcript-api` (Python, 무료 오픈소스)

### 요약 생성: Claude API (`claude-sonnet-4-6`)
```ts
// 요약 요청 예시
const summary = await anthropic.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 1024,
  messages: [{
    role: "user",
    content: `다음 YouTube 영상 스크립트를 한국어로 요약해줘.\n\n${transcript}`
  }]
})
```

### 왜 이 조합인가?
- youtube-transcript-mcp → API 키 없이 무료로 자막 추출 가능
- Claude API → 요약 품질이 가장 높고, 한국어 성능 우수
- yt-dlp → 자막 없는 영상도 음성 인식으로 처리 가능 (추후 확장)

---

## 4. 데이터 흐름

```
URL 입력
  ↓
URL 파싱 (video_id 추출)
  ↓
mcp-youtube → get_transcript(video_id)
  ↓ 실패 시
youtube-transcript-api (Python 폴백)
  ↓
Claude API → 요약 생성 (스트리밍)
  ↓
결과 표시 + 로컬 히스토리 저장
```

---

## 5. 화면 구성

- **메인**: 중앙 URL 입력창 + 요약 모드 선택 (3종) + 요약하기 버튼
- **결과**: 영상 썸네일 · 제목 · 채널명 + 요약 결과 (스트리밍) + 원문 스크립트 토글
- **히스토리**: 최근 요약 5개 카드형 표시 (로컬스토리지)

---

## 6. 개발 우선순위

| 순위 | 작업 | 기간 |
|------|------|------|
| P0 | mcp-youtube 연동 + 자막 추출 | 1일 |
| P0 | Claude API 요약 3종 구현 (스트리밍) | 1일 |
| P1 | UI 구현 (입력 · 결과 · 히스토리) | 1일 |
| P1 | Liquid 애니메이션 적용 (Framer Motion) | 0.5일 |
| P2 | 폴백 로직 · 에러 처리 · 배포 | 0.5일 |

---

## 7. 제약 및 주의사항

- 자막 없는 영상은 추출 불가 (자동자막도 없는 경우) → 안내 메시지 표시
- 비공개·연령 제한 영상 처리 불가
- 1시간 이상 영상은 토큰 초과 가능 → 앞 30분만 요약하거나 청크 분할 처리
- Claude API 비용 발생 → 요약 1회당 평균 $0.002~0.005 수준
