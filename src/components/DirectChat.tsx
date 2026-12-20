"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Image, CheckCheck, User, Phone, Video, Info } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";

interface MessageItem {
  id: string;
  senderId: string;
  content: string;
  mediaUrl?: string | null;
  readStatus: boolean;
  createdAt: string;
  sender: {
    username: string;
    profile?: { avatarUrl?: string | null };
  };
}

interface ConversationItem {
  id: string;
  members: Array<{
    user: {
      id: string;
      username: string;
      profile?: { displayName: string; avatarUrl?: string | null };
    };
  }>;
}

export default function DirectChat({
  conversation,
  currentUser,
}: {
  conversation: ConversationItem;
  currentUser: any;
}) {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const otherMember = conversation.members.find((m) => m.user.id !== currentUser?.id)?.user || {
    username: "User",
    profile: { displayName: "User", avatarUrl: null },
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000); // 3s polling for real-time messages
    return () => clearInterval(interval);
  }, [conversation.id]);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/conversations/${conversation.id}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    const optimisticText = text;
    setText("");

    try {
      const res = await fetch(`/api/conversations/${conversation.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: optimisticText }),
      });
      if (res.ok) {
        fetchMessages();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-white rounded-2xl overflow-hidden border border-zinc-800">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 bg-black flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={otherMember.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
              alt={otherMember.username}
              className="w-10 h-10 rounded-full object-cover border border-zinc-700"
            />
            <div className="w-3 h-3 bg-emerald-500 rounded-full border-2 border-black absolute bottom-0 right-0" />
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight">{otherMember.username}</p>
            <p className="text-xs text-emerald-400">Active now</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-zinc-400">
          <button className="hover:text-white transition"><Phone className="w-5 h-5" /></button>
          <button className="hover:text-white transition"><Video className="w-5 h-5" /></button>
          <button className="hover:text-white transition"><Info className="w-5 h-5" /></button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-zinc-950">
        {loading && <p className="text-center text-xs text-zinc-500 py-6">Loading chat history...</p>}

        {!loading && messages.length === 0 && (
          <div className="text-center py-12 text-zinc-500">
            <img
              src={otherMember.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
              alt={otherMember.username}
              className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-zinc-800"
            />
            <p className="font-semibold text-white">{otherMember.username}</p>
            <p className="text-xs mt-1">Send a message to start the conversation.</p>
          </div>
        )}

        {messages.map((m) => {
          const isMe = m.senderId === currentUser?.id;
          return (
            <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"} items-end gap-2`}>
              {!isMe && (
                <img
                  src={m.sender.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                  alt={m.sender.username}
                  className="w-7 h-7 rounded-full object-cover mb-1 border border-zinc-800"
                />
              )}
              <div
                className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${
                  isMe
                    ? "bg-primary text-white rounded-br-none"
                    : "bg-zinc-800 text-zinc-100 rounded-bl-none border border-zinc-700/50"
                }`}
              >
                <p>{m.content}</p>
                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-70">
                  <span>{formatTimeAgo(m.createdAt)}</span>
                  {isMe && <CheckCheck className="w-3.5 h-3.5" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Box */}
      <form onSubmit={handleSendMessage} className="p-3 bg-black border-t border-zinc-800 flex items-center gap-3">
        <button type="button" className="text-zinc-400 hover:text-white p-1">
          <Image className="w-5 h-5" />
        </button>
        <input
          type="text"
          placeholder="Message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary placeholder-zinc-500"
        />
        {text.trim() && (
          <button type="submit" className="text-primary hover:text-primary-hover p-2 font-semibold text-sm">
            Send
          </button>
        )}
      </form>
    </div>
  );
}
