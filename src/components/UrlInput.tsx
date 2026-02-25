"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Loader2 } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { MODE_LABELS, MODE_DESCRIPTIONS } from "@/lib/prompts";
import type { SummaryMode } from "@/types";

function cn(...inputs: Parameters<typeof clsx>) {
  return twMerge(clsx(inputs));
}

const liquidSpring = { type: "spring" as const, bounce: 0.4, duration: 0.6 };

interface UrlInputProps {
  onSubmit: (url: string, mode: SummaryMode) => void;
  isLoading: boolean;
}

export function UrlInput({ onSubmit, isLoading }: UrlInputProps) {
  const [url, setUrl] = useState("");
  const [mode, setMode] = useState<SummaryMode>("oneline");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim() && !isLoading) {
      onSubmit(url.trim(), mode);
    }
  };

  const modes: SummaryMode[] = ["oneline", "chapters", "insights"];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={liquidSpring}
      className="w-full max-w-2xl mx-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* URL 입력 */}
        <div className="relative">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="YouTube URL을 붙여넣으세요..."
            className={cn(
              "w-full px-5 py-4 pr-14 rounded-2xl border-2 text-base outline-none transition-all duration-200",
              "bg-white/80 backdrop-blur-sm border-gray-200",
              "placeholder:text-gray-400 text-gray-900",
              "focus:border-red-400 focus:ring-4 focus:ring-red-100"
            )}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!url.trim() || isLoading}
            className={cn(
              "absolute right-3 top-1/2 -translate-y-1/2",
              "p-2 rounded-xl transition-all duration-200",
              "bg-red-500 text-white",
              "hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* 요약 모드 선택 */}
        <div className="flex gap-3 flex-wrap">
          {modes.map((m) => (
            <motion.button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              whileTap={{ scale: 0.97 }}
              transition={liquidSpring}
              className={cn(
                "flex-1 min-w-[140px] px-4 py-3 rounded-xl border-2 text-left transition-all duration-200",
                mode === m
                  ? "border-red-400 bg-red-50 text-red-700"
                  : "border-gray-200 bg-white/70 text-gray-600 hover:border-gray-300"
              )}
              disabled={isLoading}
            >
              <div className="text-sm font-semibold">{MODE_LABELS[m]}</div>
              <div className="text-xs mt-0.5 opacity-70">{MODE_DESCRIPTIONS[m]}</div>
            </motion.button>
          ))}
        </div>
      </form>
    </motion.div>
  );
}
