"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import StoryViewer from "./StoryViewer";
import CreatePostModal from "./CreatePostModal";

interface StoryItem {
  id: string;
  user: {
    id: string;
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

interface StoriesBarProps {
  stories: StoryItem[];
  currentUser?: any;
}

export default function StoriesBar({ stories, currentUser }: StoriesBarProps) {
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [isAddStoryOpen, setIsAddStoryOpen] = useState(false);

  return (
    <div className="bg-black py-4 mb-6 flex gap-4 overflow-x-auto no-scrollbar max-w-[470px] mx-auto select-none border-b border-[#262626]">
      {/* Current User Add Story Bubble */}
      <div className="flex flex-col items-center gap-1 cursor-pointer flex-shrink-0" onClick={() => setIsAddStoryOpen(true)}>
        <div className="relative w-[66px] h-[66px] rounded-full p-0.5 border-2 border-dashed border-zinc-700 flex items-center justify-center">
          <img
            src={currentUser?.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
            alt="Your story"
            className="w-[58px] h-[58px] rounded-full object-cover"
          />
          <div className="absolute bottom-0 right-0 bg-[#0095f6] rounded-full p-0.5 border-2 border-black text-white">
            <Plus className="w-3.5 h-3.5" />
          </div>
        </div>
        <span className="text-[12px] text-zinc-300 truncate w-[70px] text-center">Your story</span>
      </div>

      {/* Followed Users Stories */}
      {stories.map((story, idx) => {
        const hasViewed = story.views?.some((v) => v.viewerId === currentUser?.id);
        return (
          <div
            key={story.id}
            onClick={() => setActiveStoryIndex(idx)}
            className="flex flex-col items-center gap-1 cursor-pointer flex-shrink-0 group"
          >
            <div className={`w-[66px] h-[66px] flex items-center justify-center ${hasViewed ? "story-ring-seen" : "story-ring-active"} transition group-hover:scale-105`}>
              <img
                src={story.user.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                alt={story.user.username}
                className="w-[58px] h-[58px] rounded-full object-cover border-2 border-black"
              />
            </div>
            <span className="text-[12px] text-zinc-300 truncate w-[70px] text-center">{story.user.username}</span>
          </div>
        );
      })}

      {activeStoryIndex !== null && (
        <StoryViewer
          stories={stories}
          initialIndex={activeStoryIndex}
          currentUser={currentUser}
          onClose={() => setActiveStoryIndex(null)}
        />
      )}

      {isAddStoryOpen && <CreatePostModal onClose={() => setIsAddStoryOpen(false)} user={currentUser} />}
    </div>
  );
}
