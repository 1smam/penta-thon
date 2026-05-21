"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { LogOut, Sparkles, Trophy } from "lucide-react";
import { WhatsNewModal } from "@/components/WhatsNewModal";

const navLinks = [
  { href: "/", label: "Dashboard" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/matches", label: "Matches" },
  { href: "/players", label: "Players" },
  { href: "/seasons", label: "Seasons" },
  { href: "/achievements", label: "Achievements" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      if (user?.email) {
        const { data } = await supabase
          .from("admins")
          .select("email")
          .eq("email", user.email)
          .maybeSingle();
        setIsAdmin(!!data);
      }
    };
    checkAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      checkAuth();
    });
    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <>
    <nav className="sticky top-0 z-40 bg-bg/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Trophy className="w-5 h-5 text-accent" />
          <span>PENTA-THON</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm transition-colors",
                pathname === link.href
                  ? "bg-bg-elevated text-white"
                  : "text-neutral-400 hover:text-white hover:bg-bg-elevated"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
              onClick={() => setShowWhatsNew(true)}
              className="btn-ghost text-sm"
              title="What's New"
            >
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="hidden sm:inline">What&apos;s New</span>
          </button>
          {user ? (
            <>
              {isAdmin && (
                <span className="hidden sm:inline-block px-2 py-0.5 text-xs bg-accent/20 text-accent rounded-md border border-accent/30">
                  Admin
                </span>
              )}
              <button onClick={handleLogout} className="btn-ghost text-sm">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link href="/login" className="btn-primary text-sm">
              Admin Login
            </Link>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex items-center gap-1 px-4 pb-3 overflow-x-auto">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-colors",
              pathname === link.href
                ? "bg-bg-elevated text-white"
                : "text-neutral-400 hover:text-white"
            )}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
    {showWhatsNew && (
      <WhatsNewModal forceOpen onClose={() => setShowWhatsNew(false)} />
    )}
    </>
  );
}
