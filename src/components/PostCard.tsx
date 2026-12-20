"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Smile } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";
import CommentModal from "./CommentModal";

interface PostCardProps {
  post: {
    id: string;
    caption?: string | null;
    location?: string | null;
    createdAt: string;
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
    }>;
    likes: Array<{ userId: string }>;
    comments: Array<{
      id: string;
      text: string;
      user: { username: string };
    }>;
    savedBy?: Array<{ userId: string }>;
    _count?: {
      likes: number;
      comments: number;
    };
  };
  currentUser?: any;
}

export default function PostCard({ post, currentUser }: PostCardProps) {
  const isLikedInitial = post.likes.some((l) => l.userId === currentUser?.id);
  const isSavedInitial = post.savedBy?.some((s) => s.userId === currentUser?.id);

  const [isLiked, setIsLiked] = useState(isLikedInitial);
  const [likeCount, setLikeCount] = useState(post._count?.likes ?? post.likes.length);
  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [quickComment, setQuickComment] = useState("");
  const [commentList, setCommentList] = useState(post.comments || []);
  const [commentCount, setCommentCount] = useState(post._count?.comments ?? post.comments.length);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const toggleLike = async () => {
    const nextState = !isLiked;
    setIsLiked(nextState);
    setLikeCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));

    try {
      if (nextState) {
        await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
      } else {
        await fetch(`/api/posts/${post.id}/like`, { method: "DELETE" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDoubleTap = () => {
    if (!isLiked) {
      toggleLike();
    }
    setShowHeartOverlay(true);
    setTimeout(() => setShowHeartOverlay(false), 800);
  };

  const toggleSave = async () => {
    const nextState = !isSaved;
    setIsSaved(nextState);

    try {
      if (nextState) {
        await fetch(`/api/posts/${post.id}/save`, { method: "POST" });
      } else {
        await fetch(`/api/posts/${post.id}/save`, { method: "DELETE" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickComment.trim() || isSubmittingComment) return;

    setIsSubmittingComment(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: quickComment }),
      });
      if (res.ok) {
        const newComment = await res.json();
        setCommentList((prev) => [newComment, ...prev]);
        setCommentCount((prev) => prev + 1);
        setQuickComment("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const mainMedia = post.media[0] || {
    fileUrl: "https://images.unsplash.com/photo-1682687220063-4742bd7fd538?auto=format&fit=crop&w=1080&q=80",
    mediaType: "IMAGE",
  };

  return (
    <article className="bg-black border-b border-[#262626] pb-4 mb-4 max-w-[470px] mx-auto select-none">
      {/* Author Header (Exact Instagram 56px height) */}
      <div className="flex items-center justify-between h-[56px] px-1">
        <Link href={`/${post.user.username}`} className="flex items-center gap-3 group">
          <div className="story-ring-active p-0.5">
            <img
              src={post.user.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
              alt={post.user.username}
              className="w-8 h-8 rounded-full object-cover border border-black"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm group-hover:underline text-white leading-none">
              {post.user.username}
            </span>
            <span className="text-zinc-500 text-xs">• {formatTimeAgo(post.createdAt)}</span>
          </div>
        </Link>
        <button className="text-zinc-400 hover:text-white p-1">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Post Media Container (1:1 / 4:5 Aspect Ratio) */}
      <div
        className="relative bg-zinc-950 flex items-center justify-center select-none overflow-hidden cursor-pointer rounded border border-[#262626]"
        onDoubleClick={handleDoubleTap}
      >
        {mainMedia.mediaType === "VIDEO" ? (
          <video src={mainMedia.fileUrl} controls className="w-full max-h-[585px] object-cover" />
        ) : (
          <img src={mainMedia.fileUrl} alt="Post content" className="w-full max-h-[585px] object-cover" />
        )}

        {/* Double-tap heart animation overlay */}
        {showHeartOverlay && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 animate-fade-in pointer-events-none">
            <Heart className="w-24 h-24 text-white fill-white animate-like-bounce drop-shadow-2xl" />
          </div>
        )}
      </div>

      {/* Action Bar (Exact Instagram 24px icons) */}
      <div className="pt-3 px-1 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={toggleLike}
              className={`transition hover:opacity-75 ${isLiked ? "text-[#ff3040] fill-[#ff3040]" : "text-white"}`}
            >
              <Heart className={`w-6 h-6 ${isLiked ? "fill-[#ff3040]" : ""}`} />
            </button>
            <button
              onClick={() => setShowCommentModal(true)}
              className="text-white hover:opacity-75 transition"
            >
              <MessageCircle className="w-6 h-6" />
            </button>
            <button className="text-white hover:opacity-75 transition">
              <Send className="w-6 h-6" />
            </button>
          </div>
          <button
            onClick={toggleSave}
            className={`transition hover:opacity-75 ${isSaved ? "text-white fill-white" : "text-white"}`}
          >
            <Bookmark className={`w-6 h-6 ${isSaved ? "fill-white" : ""}`} />
          </button>
        </div>

        {/* Like Counter */}
        <div className="text-sm font-semibold text-white">
          {likeCount.toLocaleString()} {likeCount === 1 ? "like" : "likes"}
        </div>

        {/* Caption */}
        {post.caption && (
          <div className="text-sm text-zinc-200 leading-snug">
            <Link href={`/${post.user.username}`} className="font-semibold text-white mr-2 hover:underline">
              {post.user.username}
            </Link>
            <span>{post.caption}</span>
          </div>
        )}

        {/* View Comments Link */}
        {commentCount > 0 && (
          <button
            onClick={() => setShowCommentModal(true)}
            className="text-sm text-zinc-500 hover:text-zinc-400 block transition"
          >
            View all {commentCount} comments
          </button>
        )}
      </div>

      {/* Quick Add Comment Box */}
      <form onSubmit={handleAddComment} className="mt-2 px-1 pt-2 flex items-center gap-3 text-sm">
        <input
          type="text"
          placeholder="Add a comment..."
          value={quickComment}
          onChange={(e) => setQuickComment(e.target.value)}
          className="bg-transparent border-none text-xs text-white placeholder-zinc-500 focus:outline-none flex-1"
        />
        {quickComment.trim() && (
          <button
            type="submit"
            disabled={isSubmittingComment}
            className="text-xs font-semibold text-[#0095f6] hover:text-[#1877f2] transition"
          >
            Post
          </button>
        )}
      </form>

      {showCommentModal && (
        <CommentModal post={post} currentUser={currentUser} onClose={() => setShowCommentModal(false)} />
      )}
    </article>
  );
}
