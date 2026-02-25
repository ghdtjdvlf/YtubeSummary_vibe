"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Youtube } from "lucide-react";
import { UrlInput } from "@/components/UrlInput";
import { SummaryResult } from "@/components/SummaryResult";
import { HistoryCard } from "@/components/HistoryCard";
import type { HistoryItem, SummaryMode, VideoMetadata } from "@/types";

const liquidSpring = { type: "spring" as const, bounce: 0.4, duration: 0.6 };
const MAX_HISTORY = 10;

interface SummaryState {
  metadata: VideoMetadata;
  summary: string;
  transcript: string;
  mode: SummaryMode;
  isStreaming: boolean;
}

export default function Home() {
  const [summaryState, setSummaryState] = useState<SummaryState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // 로컬스토리지에서 히스토리 로드
  useEffect(() => {
    const stored = localStorage.getItem("ytbrief_history");
    if (stored) {
      setHistory(JSON.parse(stored) as HistoryItem[]);
    }
  }, []);

  const saveHistory = (items: HistoryItem[]) => {
    localStorage.setItem("ytbrief_history", JSON.stringify(items));
    setHistory(items);
  };

  const addToHistory = (item: HistoryItem) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.id !== item.id);
      const newHistory = [item, ...filtered].slice(0, MAX_HISTORY);
      localStorage.setItem("ytbrief_history", JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const deleteHistory = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    saveHistory(updated);
  };

  const handleSubmit = async (url: string, mode: SummaryMode) => {
    setIsLoading(true);
    setError(null);
    setSummaryState(null);

    try {
      // 1. 자막 추출
      const transcriptRes = await fetch("/api/transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!transcriptRes.ok) {
        const err = await transcriptRes.json() as { error?: string };
        throw new Error(err.error ?? "자막 추출에 실패했습니다");
      }

      const { transcript, metadata } = await transcriptRes.json() as {
        transcript: string;
        metadata: VideoMetadata;
      };

      // 2. 스트리밍 요약 시작
      setSummaryState({
        metadata,
        summary: "",
        transcript,
        mode,
        isStreaming: true,
      });
      setIsLoading(false);

      const summarizeRes = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, mode }),
      });

      if (!summarizeRes.ok || !summarizeRes.body) {
        throw new Error("요약 생성에 실패했습니다");
      }

      const reader = summarizeRes.body.getReader();
      const decoder = new TextDecoder();
      let fullSummary = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullSummary += chunk;
        setSummaryState((prev) =>
          prev ? { ...prev, summary: fullSummary } : null
        );
      }

      setSummaryState((prev) =>
        prev ? { ...prev, isStreaming: false } : null
      );

      // 히스토리 저장
      const historyItem: HistoryItem = {
        id: `${metadata.videoId}_${Date.now()}`,
        videoId: metadata.videoId,
        title: metadata.title,
        thumbnailUrl: metadata.thumbnailUrl,
        mode,
        summary: fullSummary,
        createdAt: Date.now(),
      };
      addToHistory(historyItem);
    } catch (err) {
      const message = err instanceof Error ? err.message : "오류가 발생했습니다";
      setError(message);
      setIsLoading(false);
      setSummaryState(null);
    }
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setSummaryState({
      metadata: {
        videoId: item.videoId,
        title: item.title,
        thumbnailUrl: item.thumbnailUrl,
      },
      summary: item.summary,
      transcript: "",
      mode: item.mode,
      isStreaming: false,
    });
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* 헤더 */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={liquidSpring}
          className="text-center space-y-2"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="p-2.5 bg-red-500 rounded-2xl">
              <Youtube className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">YTBrief</h1>
          </div>
          <p className="text-gray-500 text-sm">
            YouTube 링크를 넣으면 AI가 영상을 요약해드립니다
          </p>
        </motion.div>

        {/* 입력 폼 */}
        <UrlInput onSubmit={handleSubmit} isLoading={isLoading} />

        {/* 에러 */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={liquidSpring}
              className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm text-center"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 요약 결과 */}
        <AnimatePresence>
          {summaryState && (
            <SummaryResult
              metadata={summaryState.metadata}
              summary={summaryState.summary}
              transcript={summaryState.transcript}
              mode={summaryState.mode}
              isStreaming={summaryState.isStreaming}
            />
          )}
        </AnimatePresence>

        {/* 히스토리 */}
        {history.length > 0 && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-3"
          >
            <h2 className="text-sm font-semibold text-gray-500 px-1">
              최근 요약
            </h2>
            <AnimatePresence>
              {history.map((item) => (
                <HistoryCard
                  key={item.id}
                  item={item}
                  onSelect={handleHistorySelect}
                  onDelete={deleteHistory}
                />
              ))}
            </AnimatePresence>
          </motion.section>
        )}
      </div>
    </main>
  );
}
