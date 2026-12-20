"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Home,
  Search,
  Compass,
  Film,
  MessageCircle,
  Heart,
  PlusSquare,
  User,
  LogOut,
  Settings,
  Shield,
  Menu,
  Instagram,
} from "lucide-react";
import CreatePostModal from "./CreatePostModal";
import SearchModal from "./SearchModal";
import NotificationDrawer from "./NotificationDrawer";

interface NavigationProps {
  user?: {
    id: string;
    username: string;
    role: string;
    profile?: {
      displayName: string;
      avatarUrl?: string | null;
    } | null;
  } | null;
}

export default function Navigation({ user }: NavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Search", onClick: () => setIsSearchOpen(true), icon: Search },
    { label: "Explore", href: "/explore", icon: Compass },
    { label: "Reels", href: "/reels", icon: Film },
    { label: "Messages", href: "/direct", icon: MessageCircle },
    { label: "Notifications", onClick: () => setIsNotificationsOpen(true), icon: Heart },
    { label: "Create", onClick: () => setIsCreateOpen(true), icon: PlusSquare },
    {
      label: "Profile",
      href: user ? `/${user.username}` : "/login",
      icon: User,
      avatar: user?.profile?.avatarUrl,
    },
  ];

  return (
    <>
      {/* Desktop Left Sidebar (Exact Instagram Web dimensions: w-[244px]) */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-screen w-[73px] xl:w-[244px] border-r border-[#262626] bg-black text-white z-40 px-3 py-6 select-none justify-between transition-all">
        <div className="flex flex-col gap-6">
          {/* Logo Header */}
          <Link href="/" className="px-3 pt-2 pb-4 flex items-center gap-3">
            {/* Small icon view */}
            <div className="xl:hidden w-7 h-7 rounded-xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center font-bold text-white shadow-md">
              <Instagram className="w-5 h-5 text-white" />
            </div>
            {/* Full text logo view */}
            <div className="hidden xl:flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center font-bold text-white">
                <Instagram className="w-4 h-4 text-white" />
              </div>
              <span className="text-2xl font-bold tracking-tight italic font-serif">
                {process.env.NEXT_PUBLIC_APP_NAME || "Instagram"}
              </span>
            </div>
          </Link>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const isActive = item.href ? pathname === item.href : false;

              if (item.onClick) {
                return (
                  <button
                    key={idx}
                    onClick={item.onClick}
                    className="flex items-center gap-4 h-[48px] px-3 rounded-lg hover:bg-[#121212] transition text-[#f5f5f5] hover:text-white w-full text-left font-normal"
                  >
                    <Icon className="w-6 h-6 flex-shrink-0" />
                    <span className="hidden xl:inline text-sm">{item.label}</span>
                  </button>
                );
              }

              return (
                <Link
                  key={idx}
                  href={item.href!}
                  className={`flex items-center gap-4 h-[48px] px-3 rounded-lg transition text-left ${
                    isActive
                      ? "bg-[#121212] text-white font-bold"
                      : "hover:bg-[#121212] text-[#f5f5f5] hover:text-white font-normal"
                  }`}
                >
                  {item.avatar ? (
                    <img
                      src={item.avatar}
                      alt={user?.username}
                      className={`w-6 h-6 rounded-full object-cover border ${
                        isActive ? "border-white" : "border-zinc-700"
                      }`}
                    />
                  ) : (
                    <Icon className={`w-6 h-6 flex-shrink-0 ${isActive ? "stroke-[2.5]" : "stroke-[1.75]"}`} />
                  )}
                  <span className="hidden xl:inline text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Options & More Menu */}
        <div className="relative">
          {isMoreMenuOpen && (
            <div className="absolute bottom-16 left-0 w-64 bg-[#121212] border border-[#262626] rounded-2xl shadow-2xl p-2 flex flex-col gap-1 z-50 animate-fade-in">
              <Link
                href="/settings"
                onClick={() => setIsMoreMenuOpen(false)}
                className="flex items-center gap-3 h-[44px] px-3 rounded-xl hover:bg-zinc-800 transition text-sm font-normal"
              >
                <Settings className="w-5 h-5 text-zinc-300" />
                Settings
              </Link>
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setIsMoreMenuOpen(false)}
                  className="flex items-center gap-3 h-[44px] px-3 rounded-xl hover:bg-zinc-800 transition text-sm font-medium text-amber-400"
                >
                  <Shield className="w-5 h-5" />
                  Admin Dashboard
                </Link>
              )}
              <hr className="border-[#262626] my-1" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 h-[44px] px-3 rounded-xl hover:bg-red-500/10 text-red-400 transition text-sm font-normal w-full text-left"
              >
                <LogOut className="w-5 h-5" />
                Log Out
              </button>
            </div>
          )}

          <button
            onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
            className="flex items-center gap-4 h-[48px] px-3 rounded-lg hover:bg-[#121212] transition text-[#f5f5f5] hover:text-white w-full"
          >
            <Menu className="w-6 h-6 flex-shrink-0" />
            <span className="hidden xl:inline text-sm font-normal">More</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-[52px] bg-black/95 backdrop-blur-md border-b border-[#262626] z-40 px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Instagram className="w-6 h-6 text-nova-pink" />
          <span className="text-xl font-bold tracking-tight italic font-serif">
            {process.env.NEXT_PUBLIC_APP_NAME || "Instagram"}
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsNotificationsOpen(true)} className="p-2 text-zinc-300 hover:text-white">
            <Heart className="w-6 h-6" />
          </button>
          <Link href="/direct" className="p-2 text-zinc-300 hover:text-white">
            <MessageCircle className="w-6 h-6" />
          </Link>
        </div>
      </header>

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-[48px] bg-black/95 backdrop-blur-md border-t border-[#262626] z-40 px-6 flex items-center justify-around">
        <Link href="/" className="text-zinc-300 hover:text-white">
          <Home className="w-6 h-6" />
        </Link>
        <button onClick={() => setIsSearchOpen(true)} className="text-zinc-300 hover:text-white">
          <Search className="w-6 h-6" />
        </button>
        <button onClick={() => setIsCreateOpen(true)} className="text-zinc-300 hover:text-white">
          <PlusSquare className="w-6 h-6" />
        </button>
        <Link href="/reels" className="text-zinc-300 hover:text-white">
          <Film className="w-6 h-6" />
        </Link>
        <Link href={user ? `/${user.username}` : "/login"} className="text-zinc-300 hover:text-white">
          {user?.profile?.avatarUrl ? (
            <img
              src={user.profile.avatarUrl}
              alt="Profile"
              className="w-6 h-6 rounded-full object-cover border border-zinc-700"
            />
          ) : (
            <User className="w-6 h-6" />
          )}
        </Link>
      </nav>

      {/* Modals & Drawers */}
      {isCreateOpen && <CreatePostModal onClose={() => setIsCreateOpen(false)} user={user} />}
      {isSearchOpen && <SearchModal onClose={() => setIsSearchOpen(false)} />}
      {isNotificationsOpen && <NotificationDrawer onClose={() => setIsNotificationsOpen(false)} />}
    </>
  );
}
