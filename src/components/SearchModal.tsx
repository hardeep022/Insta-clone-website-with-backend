"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, X, Hash, User } from "lucide-react";

interface SearchResultUser {
  id: string;
  username: string;
  profile?: {
    displayName: string;
    avatarUrl?: string;
  };
}

interface SearchResultTag {
  id: string;
  name: string;
  _count?: {
    posts: number;
  };
}

export default function SearchModal({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [userResults, setUserResults] = useState<SearchResultUser[]>([]);
  const [tagResults, setTagResults] = useState<SearchResultTag[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setUserResults([]);
      setTagResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setUserResults(data.users || []);
          setTagResults(data.hashtags || []);
        }
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center pt-10 md:pt-20 px-4">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-2xl p-4 shadow-2xl animate-fade-in text-white">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <h2 className="font-semibold text-lg">Search</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative mt-4">
          <Search className="w-5 h-5 absolute left-3 top-3 text-zinc-400" />
          <input
            type="text"
            placeholder="Search users or hashtags..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary text-white"
            autoFocus
          />
        </div>

        <div className="mt-4 max-h-80 overflow-y-auto space-y-2">
          {loading && <p className="text-center text-xs text-zinc-500 py-4">Searching...</p>}

          {!loading && query && userResults.length === 0 && tagResults.length === 0 && (
            <p className="text-center text-sm text-zinc-500 py-6">No results found for "{query}"</p>
          )}

          {userResults.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-2">Accounts</p>
              {userResults.map((u) => (
                <Link
                  key={u.id}
                  href={`/${u.username}`}
                  onClick={onClose}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-800 transition"
                >
                  {u.profile?.avatarUrl ? (
                    <img src={u.profile.avatarUrl} alt={u.username} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700">
                      <User className="w-5 h-5 text-zinc-400" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-sm leading-tight">{u.username}</p>
                    <p className="text-xs text-zinc-400">{u.profile?.displayName || u.username}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {tagResults.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-2">Hashtags</p>
              {tagResults.map((t) => (
                <Link
                  key={t.id}
                  href={`/explore?tag=${t.name}`}
                  onClick={onClose}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-800 transition"
                >
                  <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-nova-pink">
                    <Hash className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm leading-tight">#{t.name}</p>
                    <p className="text-xs text-zinc-400">{t._count?.posts || 0} posts</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
