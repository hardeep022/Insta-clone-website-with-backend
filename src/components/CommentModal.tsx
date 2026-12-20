"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Heart, Smile, Trash2, MoreHorizontal, Send, Bookmark, MessageCircle } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";

interface CommentModalProps {
  post: any;
  currentUser?: any;
  onClose: () => void;
}

export default function CommentModal({ post, currentUser, onClose }: CommentModalProps) {
  const [comments, setComments] = useState<any[]>(post.comments || []);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(post.likes?.some((l: any) => l.userId === currentUser?.id));
  const [likeCount, setLikeCount] = useState(post._count?.likes ?? post.likes?.length ?? 0);
  const [isSaved, setIsSaved] = useState(post.savedBy?.some((s: any) => s.userId === currentUser?.id));

  const toggleLike = async () => {
    const nextState = !isLiked;
    setIsLiked(nextState);
    setLikeCount((prev: number) => (nextState ? prev + 1 : Math.max(0, prev - 1)));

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

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        const newComment = await res.json();
        setComments((prev) => [newComment, ...prev]);
        setText("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (res.ok) {
        setComments((prev) => prev.filter((c) => c.id !== commentId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const mainMedia = post.media?.[0] || {
    fileUrl: "https://images.unsplash.com/photo-1682687220063-4742bd7fd538?auto=format&fit=crop&w=1080&q=80",
    mediaType: "IMAGE",
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-2 md:p-6 select-none">
      <button onClick={onClose} className="absolute top-4 right-4 text-white hover:opacity-75 p-2 z-50">
        <X className="w-7 h-7" />
      </button>

      <div className="bg-black border border-[#262626] w-full max-w-5xl h-[85vh] rounded-sm overflow-hidden shadow-2xl flex flex-col md:flex-row">
        {/* Left Side: Post Media (60% width) */}
        <div className="md:w-[60%] bg-black flex items-center justify-center relative overflow-hidden border-b md:border-b-0 md:border-r border-[#262626]">
          {mainMedia.mediaType === "VIDEO" ? (
            <video src={mainMedia.fileUrl} controls className="w-full h-full object-contain" />
          ) : (
            <img src={mainMedia.fileUrl} alt="Post media" className="w-full h-full object-contain" />
          )}
        </div>

        {/* Right Side: Post Details & Comments (40% width) */}
        <div className="md:w-[40%] flex flex-col justify-between bg-black text-white">
          {/* Post Header (h-14) */}
          <div className="p-3 border-b border-[#262626] flex items-center justify-between">
            <Link href={`/${post.user.username}`} className="flex items-center gap-3 group">
              <div className="story-ring-active p-0.5">
                <img
                  src={post.user.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                  alt={post.user.username}
                  className="w-8 h-8 rounded-full object-cover border border-black"
                />
              </div>
              <span className="font-semibold text-sm group-hover:underline">{post.user.username}</span>
            </Link>
            <button className="text-zinc-400 hover:text-white p-1">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          {/* Comments List */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {/* Author Caption as first entry */}
            {post.caption && (
              <div className="flex items-start gap-3 pb-3 border-b border-[#262626]/50 text-sm">
                <img
                  src={post.user.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                  alt={post.user.username}
                  className="w-8 h-8 rounded-full object-cover border border-zinc-800"
                />
                <div className="flex-1">
                  <span className="font-semibold mr-2">{post.user.username}</span>
                  <span className="text-zinc-200">{post.caption}</span>
                  <span className="block text-[11px] text-zinc-500 mt-1">{formatTimeAgo(post.createdAt)}</span>
                </div>
              </div>
            )}

            {comments.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-sm">
                <p className="font-semibold text-white mb-1">No comments yet.</p>
                <p className="text-xs">Start the conversation.</p>
              </div>
            ) : (
              comments.map((c) => {
                const canDelete = currentUser?.id === c.userId || currentUser?.id === post.userId || currentUser?.role === "ADMIN";
                return (
                  <div key={c.id} className="flex items-start justify-between group text-sm">
                    <div className="flex items-start gap-3 flex-1">
                      <img
                        src={c.user?.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                        alt={c.user?.username || "user"}
                        className="w-8 h-8 rounded-full object-cover border border-zinc-800"
                      />
                      <div className="flex-1">
                        <span className="font-semibold mr-2">{c.user?.username || "user"}</span>
                        <span className="text-zinc-200">{c.text}</span>
                        <div className="flex items-center gap-3 text-[11px] text-zinc-500 mt-1">
                          <span>{formatTimeAgo(c.createdAt)}</span>
                          <button className="font-semibold hover:text-zinc-300">Reply</button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="text-zinc-500 hover:text-red-500 transition">
                        <Heart className="w-3.5 h-3.5" />
                      </button>
                      {canDelete && (
                        <button
                          onClick={() => handleDeleteComment(c.id)}
                          className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Action Icons & Likes Info */}
          <div className="p-3 border-t border-[#262626] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={toggleLike}
                  className={`transition hover:opacity-75 ${isLiked ? "text-[#ff3040] fill-[#ff3040]" : "text-white"}`}
                >
                  <Heart className={`w-6 h-6 ${isLiked ? "fill-[#ff3040]" : ""}`} />
                </button>
                <button className="text-white hover:opacity-75 transition">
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

            <p className="text-sm font-semibold">{likeCount.toLocaleString()} likes</p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wide">{formatTimeAgo(post.createdAt)} AGO</p>
          </div>

          {/* Comment Form */}
          <form onSubmit={handlePostComment} className="p-3 border-t border-[#262626] flex items-center gap-3">
            <Smile className="w-6 h-6 text-zinc-400 cursor-pointer" />
            <input
              type="text"
              placeholder="Add a comment..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="bg-transparent text-sm text-white focus:outline-none flex-1 placeholder-zinc-500"
            />
            {text.trim() && (
              <button
                type="submit"
                disabled={loading}
                className="text-sm font-semibold text-[#0095f6] hover:text-[#1877f2] transition"
              >
                Post
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
