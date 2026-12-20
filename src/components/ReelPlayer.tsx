"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { Heart, MessageCircle, Send, Bookmark, Music, Volume2, VolumeX } from "lucide-react";

interface ReelItem {
  id: string;
  videoUrl: string;
  thumbnailUrl?: string | null;
  caption?: string | null;
  audioTitle?: string | null;
  createdAt: string;
  user: {
    username: string;
    profile?: {
      displayName: string;
      avatarUrl?: string | null;
    } | null;
  };
}

export default function ReelPlayer({ reel, currentUser }: { reel: ReelItem; currentUser?: any }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 50) + 12);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const toggleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1));
  };

  const toggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="relative w-full max-w-sm h-[85vh] bg-zinc-950 rounded-3xl overflow-hidden shadow-2xl border border-zinc-800 flex items-center justify-center snap-start mb-8 mx-auto">
      {/* Video element */}
      <video
        ref={videoRef}
        src={reel.videoUrl}
        loop
        autoPlay
        muted={isMuted}
        playsInline
        className="w-full h-full object-cover cursor-pointer"
        onClick={toggleSound}
      />

      {/* Sound Toggle Floating Button */}
      <button
        onClick={toggleSound}
        className="absolute top-4 right-4 bg-black/60 backdrop-blur-md p-2 rounded-full text-white z-20 hover:bg-black/80 transition"
      >
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>

      {/* Bottom Info Overlay */}
      <div className="absolute bottom-0 left-0 right-14 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-20 text-white space-y-3">
        {/* User Info Header */}
        <Link href={`/${reel.user.username}`} className="flex items-center gap-3 group">
          <img
            src={reel.user.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
            alt={reel.user.username}
            className="w-9 h-9 rounded-full object-cover border-2 border-nova-pink"
          />
          <span className="font-semibold text-sm group-hover:underline">{reel.user.username}</span>
          <button className="px-3 py-1 rounded-full border border-white text-xs font-semibold hover:bg-white hover:text-black transition">
            Follow
          </button>
        </Link>

        {/* Caption */}
        {reel.caption && <p className="text-sm font-normal text-zinc-200 line-clamp-2">{reel.caption}</p>}

        {/* Audio Track Badge */}
        <div className="flex items-center gap-2 text-xs text-zinc-300">
          <Music className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "6s" }} />
          <span className="truncate">{reel.audioTitle || "Original Audio"}</span>
        </div>
      </div>

      {/* Right Sidebar Action Icons */}
      <div className="absolute bottom-6 right-3 z-20 flex flex-col items-center gap-5 text-white">
        <button onClick={toggleLike} className="flex flex-col items-center gap-1 group">
          <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm group-hover:scale-110 transition">
            <Heart className={`w-6 h-6 ${isLiked ? "fill-nova-pink text-nova-pink" : ""}`} />
          </div>
          <span className="text-xs font-semibold">{likeCount}</span>
        </button>

        <button className="flex flex-col items-center gap-1 group">
          <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm group-hover:scale-110 transition">
            <MessageCircle className="w-6 h-6" />
          </div>
          <span className="text-xs font-semibold">18</span>
        </button>

        <button className="flex flex-col items-center gap-1 group">
          <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm group-hover:scale-110 transition">
            <Send className="w-6 h-6" />
          </div>
        </button>

        <button className="flex flex-col items-center gap-1 group">
          <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm group-hover:scale-110 transition">
            <Bookmark className="w-6 h-6" />
          </div>
        </button>
      </div>
    </div>
  );
}
