import type { VideoMetadata } from "@/types";

export function parseVideoId(url: string): string | null {
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /embed\/([a-zA-Z0-9_-]{11})/,
    /shorts\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  // 직접 video_id 형태인 경우
  if (/^[a-zA-Z0-9_-]{11}$/.test(url.trim())) {
    return url.trim();
  }

  return null;
}

export function getThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

export async function fetchVideoMetadata(videoId: string): Promise<VideoMetadata> {
  // oEmbed API로 제목/채널명 추출 (API 키 불필요)
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const res = await fetch(oembedUrl);
    if (res.ok) {
      const data = await res.json() as { title?: string; author_name?: string };
      return {
        videoId,
        title: data.title,
        channelName: data.author_name,
        thumbnailUrl: getThumbnailUrl(videoId),
      };
    }
  } catch {
    // 실패 시 기본값 반환
  }

  return {
    videoId,
    thumbnailUrl: getThumbnailUrl(videoId),
  };
}
