"use client";

import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { Compass, Search, Hash, Heart, MessageSquare } from "lucide-react";
import CommentModal from "@/components/CommentModal";

export default function ExplorePage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedPost, setSelectedPost] = useState<any>(null);

  useEffect(() => {
    fetchExplorePosts();
    fetchCurrentUser();
  }, []);

  const fetchExplorePosts = async () => {
    try {
      const res = await fetch("/api/explore");
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex">
      <Navigation user={currentUser} />

      <main className="flex-1 md:ml-16 xl:ml-64 pt-16 md:pt-8 pb-20 px-4 flex justify-center">
        <div className="w-full max-w-4xl">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Compass className="w-7 h-7 text-nova-pink" /> Explore
            </h1>
          </div>

          {loading ? (
            <p className="text-zinc-500 text-sm text-center py-20">Loading explore feed...</p>
          ) : (
            <div className="grid grid-cols-3 gap-1 md:gap-4">
              {posts.map((post) => {
                const mediaItem = post.media?.[0] || { fileUrl: "", mediaType: "IMAGE" };
                return (
                  <div
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                    className="relative aspect-square bg-zinc-900 rounded-xl overflow-hidden cursor-pointer group select-none"
                  >
                    {mediaItem.mediaType === "VIDEO" ? (
                      <video src={mediaItem.fileUrl} className="w-full h-full object-cover" />
                    ) : (
                      <img src={mediaItem.fileUrl} alt="Explore media" className="w-full h-full object-cover" />
                    )}

                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-6 text-white font-bold text-sm">
                      <div className="flex items-center gap-1.5">
                        <Heart className="w-5 h-5 fill-white" />
                        <span>{post._count?.likes || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MessageSquare className="w-5 h-5 fill-white" />
                        <span>{post._count?.comments || 0}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {selectedPost && (
        <CommentModal post={selectedPost} currentUser={currentUser} onClose={() => setSelectedPost(null)} />
      )}
    </div>
  );
}
