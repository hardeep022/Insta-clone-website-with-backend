"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import Link from "next/link";
import { Grid, Bookmark, Lock, Settings, Film, Heart, MessageSquare, Tag } from "lucide-react";
import CommentModal from "@/components/CommentModal";

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;

  const [profileData, setProfileData] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"POSTS" | "REELS" | "SAVED">("POSTS");
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isPendingRequest, setIsPendingRequest] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchCurrentUser();
  }, [username]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`/api/users/${username}`);
      if (res.ok) {
        const data = await res.json();
        setProfileData(data.user);
        setIsFollowing(data.user.isFollowing);
        setIsPendingRequest(data.user.isPendingRequest);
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

  const toggleFollow = async () => {
    if (!currentUser) {
      router.push("/login");
      return;
    }

    try {
      if (isFollowing || isPendingRequest) {
        await fetch(`/api/users/${profileData.id}/follow`, { method: "DELETE" });
        setIsFollowing(false);
        setIsPendingRequest(false);
      } else {
        const res = await fetch(`/api/users/${profileData.id}/follow`, { method: "POST" });
        const data = await res.json();
        if (data.isPending) {
          setIsPendingRequest(true);
        } else {
          setIsFollowing(true);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startConversation = async () => {
    if (!currentUser) {
      router.push("/login");
      return;
    }
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: profileData.id }),
      });
      if (res.ok) {
        const conv = await res.json();
        router.push(`/direct?conv=${conv.id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex">
        <Navigation user={currentUser} />
        <main className="flex-1 md:ml-[73px] xl:ml-[244px] pt-20 px-4 flex justify-center">
          <p className="text-zinc-500 text-sm">Loading profile...</p>
        </main>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-black text-white flex">
        <Navigation user={currentUser} />
        <main className="flex-1 md:ml-[73px] xl:ml-[244px] pt-20 px-4 text-center">
          <h2 className="text-xl font-bold mb-2">User Not Found</h2>
          <p className="text-zinc-400 text-sm mb-4">The link you followed may be broken, or the page may have been removed.</p>
          <Link href="/" className="text-[#0095f6] hover:underline text-sm font-semibold">
            Go back to NovaSocial.
          </Link>
        </main>
      </div>
    );
  }

  const postsToDisplay = activeTab === "POSTS" ? profileData.posts || [] : profileData.savedPosts || [];

  return (
    <div className="min-h-screen bg-black text-white flex select-none">
      <Navigation user={currentUser} />

      <main className="flex-1 md:ml-[73px] xl:ml-[244px] pt-8 pb-20 px-4 md:px-12 flex justify-center">
        <div className="w-full max-w-[935px]">
          {/* Profile Header (Exact Instagram 150px avatar) */}
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-20 pb-12 border-b border-[#262626]">
            {/* Avatar Circle */}
            <div className="story-ring-active p-1 flex-shrink-0">
              <img
                src={profileData.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80"}
                alt={profileData.username}
                className="w-28 h-28 md:w-[150px] md:h-[150px] rounded-full object-cover border-4 border-black"
              />
            </div>

            {/* Right Information Column */}
            <div className="flex-1 space-y-5 text-center md:text-left">
              {/* Username & Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <h1 className="text-xl font-normal tracking-tight flex items-center gap-2">
                  {profileData.username}
                  {profileData.profile?.isPrivate && <Lock className="w-4 h-4 text-zinc-400" />}
                </h1>

                <div className="flex items-center gap-2">
                  {profileData.isOwner ? (
                    <>
                      <Link
                        href="/settings"
                        className="px-4 h-[32px] flex items-center rounded-lg bg-[#363636] hover:bg-[#262626] font-semibold text-sm transition"
                      >
                        Edit profile
                      </Link>
                      <Link
                        href="/settings"
                        className="px-4 h-[32px] flex items-center rounded-lg bg-[#363636] hover:bg-[#262626] font-semibold text-sm transition"
                      >
                        View archive
                      </Link>
                      <Link href="/settings" className="p-2 text-zinc-300 hover:text-white">
                        <Settings className="w-5 h-5" />
                      </Link>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={toggleFollow}
                        className={`px-5 h-[32px] rounded-lg font-semibold text-sm transition ${
                          isFollowing || isPendingRequest
                            ? "bg-[#363636] hover:bg-[#262626] text-white"
                            : "bg-[#0095f6] hover:bg-[#1877f2] text-white"
                        }`}
                      >
                        {isPendingRequest ? "Requested" : isFollowing ? "Following" : "Follow"}
                      </button>
                      <button
                        onClick={startConversation}
                        className="px-4 h-[32px] rounded-lg bg-[#363636] hover:bg-[#262626] font-semibold text-sm transition"
                      >
                        Message
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Stats Bar */}
              <div className="flex items-center justify-center md:justify-start gap-10 text-[16px]">
                <div>
                  <span className="font-semibold text-white mr-1">{profileData.counts?.posts || 0}</span>
                  <span className="text-zinc-300">posts</span>
                </div>
                <div>
                  <span className="font-semibold text-white mr-1">{profileData.counts?.followers || 0}</span>
                  <span className="text-zinc-300">followers</span>
                </div>
                <div>
                  <span className="font-semibold text-white mr-1">{profileData.counts?.following || 0}</span>
                  <span className="text-zinc-300">following</span>
                </div>
              </div>

              {/* Bio Details */}
              <div className="text-sm space-y-1">
                <p className="font-semibold text-white">{profileData.profile?.displayName}</p>
                <p className="text-zinc-200 whitespace-pre-line">{profileData.profile?.bio}</p>
                {profileData.profile?.website && (
                  <a
                    href={profileData.profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#e0f1ff] hover:underline block text-xs"
                  >
                    {profileData.profile.website}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Privacy Enforcement */}
          {!profileData.canViewContent ? (
            <div className="text-center py-20 bg-black border border-[#262626] rounded-sm mt-8 p-6 space-y-3">
              <Lock className="w-12 h-12 mx-auto text-zinc-500" />
              <h3 className="text-lg font-bold">This Account is Private</h3>
              <p className="text-sm text-zinc-400 max-w-sm mx-auto">
                Follow this account to see their photos and videos.
              </p>
            </div>
          ) : (
            <>
              {/* Media Navigation Tabs Bar (Exact Instagram 52px height) */}
              <div className="flex justify-center border-t border-[#262626] text-[12px] font-semibold uppercase tracking-widest mt-[-1px]">
                <button
                  onClick={() => setActiveTab("POSTS")}
                  className={`flex items-center gap-2 h-[52px] px-6 border-t border-white transition ${
                    activeTab === "POSTS" ? "border-white text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" /> Posts
                </button>
                <button
                  onClick={() => setActiveTab("REELS")}
                  className={`flex items-center gap-2 h-[52px] px-6 border-t transition ${
                    activeTab === "REELS" ? "border-white text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" /> Reels
                </button>
                {profileData.isOwner && (
                  <button
                    onClick={() => setActiveTab("SAVED")}
                    className={`flex items-center gap-2 h-[52px] px-6 border-t transition ${
                      activeTab === "SAVED" ? "border-white text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" /> Saved
                  </button>
                )}
              </div>

              {/* Grid Posts Display (3 Columns, Aspect 1:1) */}
              {postsToDisplay.length === 0 ? (
                <div className="text-center py-24 text-zinc-500">
                  <Grid className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p className="text-sm font-semibold">No posts yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-1 md:gap-7 mt-4">
                  {postsToDisplay.map((post: any) => {
                    const mediaItem = post.media?.[0] || { fileUrl: "", mediaType: "IMAGE" };
                    return (
                      <div
                        key={post.id}
                        onClick={() =>
                          setSelectedPost({
                            ...post,
                            user: {
                              username: profileData.username,
                              profile: profileData.profile,
                            },
                          })
                        }
                        className="relative aspect-square bg-zinc-950 overflow-hidden cursor-pointer group select-none"
                      >
                        {mediaItem.mediaType === "VIDEO" ? (
                          <video src={mediaItem.fileUrl} className="w-full h-full object-cover" />
                        ) : (
                          <img src={mediaItem.fileUrl} alt="Post preview" className="w-full h-full object-cover" />
                        )}

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-6 text-white font-bold text-sm">
                          <div className="flex items-center gap-1.5">
                            <Heart className="w-5 h-5 fill-white" />
                            <span>{post.likes?.length || 0}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MessageSquare className="w-5 h-5 fill-white" />
                            <span>{post.comments?.length || 0}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {selectedPost && (
        <CommentModal post={selectedPost} currentUser={currentUser} onClose={() => setSelectedPost(null)} />
      )}
    </div>
  );
}
