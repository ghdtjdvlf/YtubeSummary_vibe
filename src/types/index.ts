export type SummaryMode = "oneline" | "chapters" | "insights";

export interface VideoMetadata {
  videoId: string;
  title?: string;
  channelName?: string;
  thumbnailUrl?: string;
}

export interface TranscriptResult {
  transcript: string;
  metadata: VideoMetadata;
}

export interface HistoryItem {
  id: string;
  videoId: string;
  title?: string;
  thumbnailUrl?: string;
  mode: SummaryMode;
  summary: string;
  createdAt: number;
}
