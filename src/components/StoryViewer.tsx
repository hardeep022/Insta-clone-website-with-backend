"use client";

import { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";

interface StoryItem {
  id: string;
  user: {
    username: string;
    profile?: {
      displayName: string;
      avatarUrl?: string | null;
    } | null;
  };
  media: Array<{
    id: string;
    fileUrl: string;
    mediaType: string;
    caption?: string | null;
  }>;
  views?: Array<{ viewerId: string }>;
  createdAt: string;
  expiresAt: string;
}

interface StoryViewerProps {
  stories: StoryItem[];
  initialIndex: number;
  currentUser?: any;
  onClose: () => void;
}

export default function StoryViewer({ stories, initialIndex, currentUser, onClose }: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);

  const currentStory = stories[currentIndex];
  const currentMedia = currentStory?.media[0] || {
    fileUrl: "https://images.unsplash.com/photo-1682687220063-4742bd7fd538?auto=format&fit=crop&w=1080&q=80",
    mediaType: "IMAGE",
    caption: "",
  };

  useEffect(() => {
    if (!currentStory) return;

    // Record view
    fetch(`/api/stories/${currentStory.id}/view`, { method: "POST" }).catch(console.error);

    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  if (!currentStory) return null;

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-lg z-50 flex items-center justify-center p-2 md:p-6 select-none">
      {/* Close button */}
      <button onClick={onClose} className="absolute top-4 right-4 text-zinc-400 hover:text-white p-2 z-50">
        <X className="w-8 h-8" />
      </button>

      {/* Prev / Next navigation buttons */}
      {currentIndex > 0 && (
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-zinc-800/80 hover:bg-zinc-700 p-3 rounded-full text-white z-50 hidden md:block"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {currentIndex < stories.length - 1 && (
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-zinc-800/80 hover:bg-zinc-700 p-3 rounded-full text-white z-50 hidden md:block"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Story Player Container */}
      <div className="relative w-full max-w-sm h-[85vh] bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl border border-zinc-800 flex flex-col justify-between">
        {/* Top Progress Bar & Header */}
        <div className="absolute top-0 left-0 right-0 z-20 p-3 bg-gradient-to-b from-black/80 to-transparent">
          {/* Progress Indicators */}
          <div className="flex gap-1.5 mb-3">
            {stories.map((_, i) => (
              <div key={i} className="h-1 flex-1 bg-zinc-700/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100"
                  style={{
                    width: i === currentIndex ? `${progress}%` : i < currentIndex ? "100%" : "0%",
                  }}
                />
              </div>
            ))}
          </div>

          {/* User Info Header */}
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <img
                src={currentStory.user.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                alt={currentStory.user.username}
                className="w-8 h-8 rounded-full object-cover border border-zinc-700"
              />
              <span className="font-semibold text-sm">{currentStory.user.username}</span>
              <span className="text-xs text-zinc-400">{formatTimeAgo(currentStory.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Media Container */}
        <div className="relative w-full h-full flex items-center justify-center bg-black">
          {currentMedia.mediaType === "VIDEO" ? (
            <video src={currentMedia.fileUrl} autoPlay loop muted className="w-full h-full object-cover" />
          ) : (
            <img src={currentMedia.fileUrl} alt="Story" className="w-full h-full object-cover" />
          )}

          {/* Touch navigation zones */}
          <div className="absolute inset-y-0 left-0 w-1/3 z-10" onClick={handlePrev} />
          <div className="absolute inset-y-0 right-0 w-1/3 z-10" onClick={handleNext} />
        </div>

        {/* Bottom Caption & Viewers */}
        {(currentMedia.caption || currentStory.views) && (
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent z-20 text-white space-y-2">
            {currentMedia.caption && <p className="text-sm font-medium">{currentMedia.caption}</p>}
            {currentStory.views && (
              <div className="flex items-center gap-1 text-xs text-zinc-400">
                <Eye className="w-4 h-4" /> {currentStory.views.length} viewers
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
