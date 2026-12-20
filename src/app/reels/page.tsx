"use client";

import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import ReelPlayer from "@/components/ReelPlayer";
import { Film } from "lucide-react";

export default function ReelsPage() {
  const [reels, setReels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    fetchReels();
    fetchCurrentUser();
  }, []);

  const fetchReels = async () => {
    try {
      const res = await fetch("/api/reels");
      if (res.ok) {
        const data = await res.json();
        setReels(data.reels || []);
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

      <main className="flex-1 md:ml-16 xl:ml-64 pt-14 md:pt-6 pb-20 px-4 flex flex-col items-center justify-center">
        {loading ? (
          <p className="text-zinc-500 text-sm py-20">Loading reels...</p>
        ) : reels.length === 0 ? (
          <div className="text-center py-20 text-zinc-500">
            <Film className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold">No reels available right now</p>
          </div>
        ) : (
          <div className="w-full max-w-md snap-y snap-mandatory h-[88vh] overflow-y-auto no-scrollbar">
            {reels.map((reel) => (
              <ReelPlayer key={reel.id} reel={reel} currentUser={currentUser} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
