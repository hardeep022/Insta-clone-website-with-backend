"use client";

import { useState } from "react";
import { X, Image, Video, Film, MapPin, Hash, Sparkles } from "lucide-react";

interface CreatePostModalProps {
  onClose: () => void;
  user?: any;
}

export default function CreatePostModal({ onClose }: CreatePostModalProps) {
  const [contentType, setContentType] = useState<"POST" | "STORY" | "REEL">("POST");
  const [mediaUrl, setMediaUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePresetMedia = (url: string) => {
    setMediaUrl(url);
  };

  const sampleImages = [
    "https://images.unsplash.com/photo-1682687220063-4742bd7fd538?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1080&q=80",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaUrl.trim()) {
      setError("Please provide or select a media URL");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (contentType === "POST") {
        const res = await fetch("/api/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mediaUrl,
            caption,
            location,
          }),
        });
        if (!res.ok) throw new Error("Failed to create post");
      } else if (contentType === "STORY") {
        const res = await fetch("/api/stories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaUrl, caption }),
        });
        if (!res.ok) throw new Error("Failed to upload story");
      } else if (contentType === "REEL") {
        const res = await fetch("/api/reels", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ videoUrl: mediaUrl, caption }),
        });
        if (!res.ok) throw new Error("Failed to publish reel");
      }

      onClose();
      window.location.reload();
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl animate-fade-in text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <div className="flex gap-2">
            <button
              onClick={() => setContentType("POST")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                contentType === "POST" ? "bg-primary text-white" : "bg-zinc-800 text-zinc-400"
              }`}
            >
              Post
            </button>
            <button
              onClick={() => setContentType("STORY")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                contentType === "STORY" ? "bg-nova-pink text-white" : "bg-zinc-800 text-zinc-400"
              }`}
            >
              Story
            </button>
            <button
              onClick={() => setContentType("REEL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                contentType === "REEL" ? "bg-nova-purple text-white" : "bg-zinc-800 text-zinc-400"
              }`}
            >
              Reel
            </button>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">{error}</div>}

          {/* Media URL Input */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Media File URL (Image or Video)
            </label>
            <input
              type="text"
              placeholder="https://images.unsplash.com/..."
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
            />
          </div>

          {/* Preset Samples */}
          <div>
            <span className="text-xs text-zinc-500 mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> Select sample media preview:
            </span>
            <div className="grid grid-cols-4 gap-2 mt-1">
              {sampleImages.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`Sample ${i}`}
                  onClick={() => handlePresetMedia(img)}
                  className={`h-16 w-full object-cover rounded-lg cursor-pointer border-2 transition ${
                    mediaUrl === img ? "border-primary scale-95" : "border-transparent hover:border-zinc-500"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Media Preview Box */}
          {mediaUrl && (
            <div className="h-44 bg-zinc-950 rounded-xl border border-zinc-800 overflow-hidden flex items-center justify-center relative">
              <img src={mediaUrl} alt="Preview" className="h-full w-full object-cover" />
            </div>
          )}

          {/* Caption */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Caption</label>
            <textarea
              placeholder="Write a caption... (e.g. Exploring nature #travel #vibes)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-primary resize-none"
            />
          </div>

          {/* Location */}
          {contentType === "POST" && (
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Location (Optional)</label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Add location (e.g. San Francisco, CA)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          )}

          <div className="pt-2 flex justify-end gap-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-primary hover:bg-primary-hover text-white transition disabled:opacity-50"
            >
              {loading ? "Publishing..." : `Share ${contentType}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
