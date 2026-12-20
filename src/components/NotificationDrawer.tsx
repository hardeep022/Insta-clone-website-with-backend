"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, Heart, MessageCircle, UserPlus, CheckCircle, Bell } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";

interface NotificationItem {
  id: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  actor: {
    username: string;
    profile?: {
      displayName: string;
      avatarUrl?: string;
    };
  };
  entityId?: string;
}

export default function NotificationDrawer({ onClose }: { onClose: () => void }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications/read-all", { method: "POST" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case "LIKE":
        return <Heart className="w-4 h-4 text-nova-pink fill-nova-pink" />;
      case "COMMENT":
        return <MessageCircle className="w-4 h-4 text-blue-400" />;
      case "FOLLOW":
      case "FOLLOW_REQUEST":
        return <UserPlus className="w-4 h-4 text-emerald-400" />;
      default:
        return <Bell className="w-4 h-4 text-amber-400" />;
    }
  };

  const renderText = (n: NotificationItem) => {
    const name = n.actor.profile?.displayName || n.actor.username;
    switch (n.type) {
      case "LIKE":
        return <>liked your post.</>;
      case "COMMENT":
        return <>commented on your post.</>;
      case "FOLLOW":
        return <>started following you.</>;
      case "FOLLOW_REQUEST":
        return <>requested to follow you.</>;
      default:
        return <>interacted with you.</>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center md:justify-end pt-10 md:pt-4 md:pr-4 px-4">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-2xl p-4 shadow-2xl animate-fade-in text-white max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-lg">Notifications</h2>
            <button
              onClick={markAllRead}
              className="text-xs text-primary hover:underline ml-2 flex items-center gap-1"
            >
              <CheckCircle className="w-3 h-3" /> Mark all read
            </button>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-3 flex-1 overflow-y-auto space-y-2 pr-1">
          {loading && <p className="text-center text-xs text-zinc-500 py-6">Loading notifications...</p>}

          {!loading && notifications.length === 0 && (
            <div className="text-center py-10 text-zinc-500">
              <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No notifications yet</p>
            </div>
          )}

          {notifications.map((n) => (
            <Link
              key={n.id}
              href={`/${n.actor.username}`}
              onClick={onClose}
              className={`flex items-center gap-3 p-3 rounded-xl transition ${
                n.isRead ? "bg-zinc-900/50 hover:bg-zinc-800/80" : "bg-zinc-800/90 border border-zinc-700/50"
              }`}
            >
              <div className="relative flex-shrink-0">
                <img
                  src={n.actor.profile?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                  alt={n.actor.username}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="absolute -bottom-1 -right-1 bg-zinc-900 rounded-full p-1 border border-zinc-800">
                  {renderIcon(n.type)}
                </div>
              </div>
              <div className="flex-1 text-sm leading-snug">
                <span className="font-semibold text-white">{n.actor.username} </span>
                <span className="text-zinc-300">{renderText(n)} </span>
                <span className="text-xs text-zinc-500 block mt-0.5">{formatTimeAgo(n.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
