import Navigation from "@/components/Navigation";
import StoriesBar from "@/components/StoriesBar";
import PostCard from "@/components/PostCard";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSessionUser();

  // Fetch active non-expired stories
  const now = new Date();
  const rawStories = await prisma.story.findMany({
    where: { expiresAt: { gt: now } },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          profile: { select: { displayName: true, avatarUrl: true } },
        },
      },
      media: true,
      views: { select: { viewerId: true } },
    },
  });

  const stories = rawStories.map((s) => ({
    ...s,
    createdAt: s.createdAt.toISOString(),
    expiresAt: s.expiresAt.toISOString(),
  }));

  // Fetch feed posts
  let followedUserIds: string[] = [];
  if (user) {
    const follows = await prisma.follow.findMany({
      where: { followerId: user.id },
      select: { followingId: true },
    });
    followedUserIds = follows.map((f) => f.followingId);
    followedUserIds.push(user.id);
  }

  const rawPosts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          profile: { select: { displayName: true, avatarUrl: true } },
        },
      },
      media: { orderBy: { order: "asc" } },
      likes: { select: { userId: true } },
      savedBy: { select: { userId: true } },
      comments: {
        take: 3,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, username: true, profile: { select: { avatarUrl: true } } },
          },
        },
      },
      _count: { select: { likes: true, comments: true } },
    },
  });

  const posts = rawPosts.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    comments: p.comments.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
  }));

  // Suggested creators for right sidebar
  const suggestedUsers = await prisma.user.findMany({
    where: user ? { id: { not: user.id } } : {},
    take: 5,
    include: {
      profile: true,
    },
  });

  return (
    <div className="min-h-screen bg-black text-white flex select-none">
      {/* Sidebar Navigation */}
      <Navigation user={user} />

      {/* Main Container Layout */}
      <main className="flex-1 md:ml-[73px] xl:ml-[244px] pt-14 md:pt-8 pb-20 px-4 flex justify-center">
        <div className="w-full max-w-[630px] lg:max-w-[1000px] flex gap-16 justify-center">
          {/* Main Feed Column (w-[470px]) */}
          <div className="w-full max-w-[470px]">
            {/* Stories Carousel */}
            <StoriesBar stories={stories} currentUser={user} />

            {/* Post Feed */}
            {posts.length === 0 ? (
              <div className="text-center py-20 bg-black border border-[#262626] rounded-sm p-6 space-y-2">
                <h3 className="text-lg font-bold">Welcome to NovaSocial</h3>
                <p className="text-xs text-zinc-400">Follow creators or upload a post to get started.</p>
              </div>
            ) : (
              posts.map((post) => <PostCard key={post.id} post={post} currentUser={user} />)
            )}
          </div>

          {/* Right Recommendation Sidebar (Exact Instagram Web width w-[319px]) */}
          <aside className="hidden lg:block w-[319px] space-y-6 pt-4">
            {/* Logged-in User Profile Card */}
            {user ? (
              <div className="flex items-center justify-between">
                <Link href={`/${user.username}`} className="flex items-center gap-3 group">
                  <img
                    src={user.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                    alt={user.username}
                    className="w-14 h-14 rounded-full object-cover border border-[#262626]"
                  />
                  <div>
                    <span className="font-semibold text-sm text-white group-hover:underline block leading-tight">
                      {user.username}
                    </span>
                    <span className="text-xs text-zinc-400 block">{user.profile?.displayName}</span>
                  </div>
                </Link>
                <Link href="/settings" className="text-xs font-semibold text-[#0095f6] hover:text-white transition">
                  Switch
                </Link>
              </div>
            ) : (
              <div className="p-4 bg-[#121212] border border-[#262626] rounded-xl space-y-3">
                <p className="text-sm font-semibold">Log in to NovaSocial</p>
                <p className="text-xs text-zinc-400">Discover photos, videos and stories from creators worldwide.</p>
                <div className="flex gap-2 pt-1">
                  <Link
                    href="/login"
                    className="flex-1 py-1.5 text-center text-xs font-semibold bg-[#0095f6] hover:bg-[#1877f2] rounded transition text-white"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/register"
                    className="flex-1 py-1.5 text-center text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 rounded transition"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            )}

            {/* Suggested Creators Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-zinc-400">Suggested for you</span>
                <Link href="/explore" className="text-white hover:text-zinc-400">
                  See All
                </Link>
              </div>

              <div className="space-y-3">
                {suggestedUsers.map((su) => (
                  <div key={su.id} className="flex items-center justify-between">
                    <Link href={`/${su.username}`} className="flex items-center gap-3 group">
                      <img
                        src={su.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                        alt={su.username}
                        className="w-11 h-11 rounded-full object-cover border border-[#262626]"
                      />
                      <div>
                        <span className="font-semibold text-xs text-white group-hover:underline block leading-tight">
                          {su.username}
                        </span>
                        <span className="text-[10px] text-zinc-500 block">{su.profile?.displayName || "Suggested for you"}</span>
                      </div>
                    </Link>
                    <Link
                      href={`/${su.username}`}
                      className="text-xs font-semibold text-[#0095f6] hover:text-white transition"
                    >
                      Follow
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Copyright & Links Footer */}
            <div className="text-[11px] text-zinc-500 space-y-3 pt-4 border-t border-[#262626]">
              <p className="leading-relaxed">About · Help · Press · API · Jobs · Privacy · Terms · Locations · Language · Meta Verified</p>
              <p className="uppercase">© 2026 INSTAGRAM FROM META</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
