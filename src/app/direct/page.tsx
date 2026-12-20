"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navigation from "@/components/Navigation";
import DirectChat from "@/components/DirectChat";
import { MessageCircle, Edit } from "lucide-react";

function DirectPageContent() {
  const searchParams = useSearchParams();
  const activeConvId = searchParams.get("conv");

  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCurrentUser();
    fetchConversations();
  }, []);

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

  const fetchConversations = async () => {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        const convs = data.conversations || [];
        setConversations(convs);

        if (activeConvId) {
          const match = convs.find((c: any) => c.id === activeConvId);
          if (match) setSelectedConv(match);
        } else if (convs.length > 0) {
          setSelectedConv(convs[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex">
      <Navigation user={currentUser} />

      <main className="flex-1 md:ml-16 xl:ml-64 pt-14 md:pt-6 pb-20 px-2 md:px-6 flex justify-center">
        <div className="w-full max-w-5xl h-[85vh] bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl flex">
          {/* Left Column: Conversation List */}
          <div className="w-full md:w-80 border-r border-zinc-800 flex flex-col bg-black">
            <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
              <span className="font-bold text-lg">{currentUser?.username || "Messages"}</span>
              <button className="text-zinc-400 hover:text-white p-1">
                <Edit className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {loading && <p className="text-center text-xs text-zinc-500 py-6">Loading chats...</p>}

              {!loading && conversations.length === 0 && (
                <div className="text-center py-10 text-zinc-500 text-xs">No active conversations yet</div>
              )}

              {conversations.map((conv) => {
                const other = conv.members.find((m: any) => m.user.id !== currentUser?.id)?.user || {
                  username: "User",
                  profile: { displayName: "User", avatarUrl: null },
                };
                const lastMsg = conv.messages?.[0];
                const isSelected = selectedConv?.id === conv.id;

                return (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConv(conv)}
                    className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition ${
                      isSelected ? "bg-zinc-800" : "hover:bg-zinc-900"
                    }`}
                  >
                    <img
                      src={other.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                      alt={other.username}
                      className="w-12 h-12 rounded-full object-cover border border-zinc-700"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{other.username}</p>
                      <p className="text-xs text-zinc-400 truncate">{lastMsg ? lastMsg.content : "Started conversation"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Chat Window */}
          <div className="hidden md:flex flex-1 flex-col bg-zinc-950">
            {selectedConv ? (
              <DirectChat conversation={selectedConv} currentUser={currentUser} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-6 text-center">
                <MessageCircle className="w-16 h-16 mb-3 opacity-30 text-nova-pink" />
                <h3 className="text-lg font-bold text-white">Your Messages</h3>
                <p className="text-xs text-zinc-400 mt-1">Send private photos and messages to a friend.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DirectPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black text-white p-10">Loading Messages...</div>}>
      <DirectPageContent />
    </Suspense>
  );
}
