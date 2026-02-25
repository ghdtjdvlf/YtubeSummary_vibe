"use client";

import { motion } from "framer-motion";
import { Clock, Trash2 } from "lucide-react";
import { MODE_LABELS } from "@/lib/prompts";
import type { HistoryItem } from "@/types";

const liquidSpring = { type: "spring" as const, bounce: 0.4, duration: 0.6 };

interface HistoryCardProps {
  item: HistoryItem;
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
}

export function HistoryCard({ item, onSelect, onDelete }: HistoryCardProps) {
  const timeAgo = getTimeAgo(item.createdAt);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={liquidSpring}
      className="group relative p-4 bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200 hover:border-gray-300 cursor-pointer transition-all"
      onClick={() => onSelect(item)}
    >
      <div className="flex gap-3">
        {item.thumbnailUrl && (
          <img
            src={item.thumbnailUrl}
            alt=""
            className="w-20 h-12 object-cover rounded-lg flex-shrink-0 bg-gray-100"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.src.includes("maxresdefault")) {
                img.src = img.src.replace("maxresdefault", "hqdefault");
              }
            }}
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-800 line-clamp-1">
            {item.title ?? item.videoId}
          </p>
          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
            {item.summary}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="px-1.5 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
              {MODE_LABELS[item.mode]}
            </span>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              {timeAgo}
            </span>
          </div>
        </div>
      </div>

      {/* 삭제 버튼 */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete(item.id);
        }}
        className="absolute top-2 right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return "방금 전";
  if (mins < 60) return `${mins}분 전`;
  if (hours < 24) return `${hours}시간 전`;
  return `${days}일 전`;
}
