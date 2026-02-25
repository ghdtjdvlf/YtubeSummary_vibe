"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";
import { MODE_LABELS } from "@/lib/prompts";
import type { SummaryMode, VideoMetadata } from "@/types";

function cn(...inputs: Parameters<typeof clsx>) {
  return twMerge(clsx(inputs));
}

const liquidSpring = { type: "spring" as const, bounce: 0.4, duration: 0.6 };

interface SummaryResultProps {
  metadata: VideoMetadata;
  summary: string;
  transcript: string;
  mode: SummaryMode;
  isStreaming: boolean;
}

export function SummaryResult({
  metadata,
  summary,
  transcript,
  mode,
  isStreaming,
}: SummaryResultProps) {
  const [copied, setCopied] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={liquidSpring}
      className="w-full max-w-2xl mx-auto space-y-4"
    >
      {/* 영상 정보 카드 */}
      <div className="flex gap-4 p-4 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200">
        {metadata.thumbnailUrl && (
          <img
            src={metadata.thumbnailUrl}
            alt="thumbnail"
            className="w-28 h-16 object-cover rounded-xl flex-shrink-0 bg-gray-100"
            onError={(e) => {
              // maxresdefault 실패 시 hqdefault 시도
              const img = e.currentTarget;
              if (img.src.includes("maxresdefault")) {
                img.src = img.src.replace("maxresdefault", "hqdefault");
              }
            }}
          />
        )}
        <div className="min-w-0">
          {metadata.title && (
            <p className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">
              {metadata.title}
            </p>
          )}
          {metadata.channelName && (
            <p className="text-xs text-gray-500 mt-1">{metadata.channelName}</p>
          )}
          <span className="inline-block mt-2 px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
            {MODE_LABELS[mode]}
          </span>
        </div>
      </div>

      {/* 요약 결과 카드 */}
      <div className="p-5 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">요약 결과</h3>
          {!isStreaming && summary && (
            <motion.button
              onClick={handleCopy}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                copied
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  복사됨
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  복사
                </>
              )}
            </motion.button>
          )}
        </div>

        <div className="min-h-[60px]">
          {isStreaming && !summary ? (
            <div className="flex items-center gap-2 text-gray-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">요약 생성 중...</span>
            </div>
          ) : (
            <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
              {summary}
              {isStreaming && (
                <span className="inline-block w-0.5 h-4 bg-gray-400 animate-pulse ml-0.5 align-text-bottom" />
              )}
            </p>
          )}
        </div>
      </div>

      {/* 원문 스크립트 토글 */}
      {transcript && (
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-200 overflow-hidden">
          <button
            onClick={() => setShowTranscript((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-3.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <span className="font-medium">원문 스크립트</span>
            {showTranscript ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          <AnimatePresence>
            {showTranscript && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="px-5 pb-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto pt-3">
                    {transcript}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
