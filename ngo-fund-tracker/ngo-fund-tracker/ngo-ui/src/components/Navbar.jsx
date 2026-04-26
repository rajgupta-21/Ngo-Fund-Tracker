"use client";
import Link from "next/link";
import { useWeb3 } from "../lib/Web3Context";
import { useAuth } from "../lib/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

function shorten(addr) {
  return addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "";
}

export default function Navbar() {
  const { account, connect, connecting, chainId, addLocalNetwork, isConnected } = useWeb3();
  const { user, isLoggedIn, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const links = [
    { href: "/", label: "Dashboard" },
    { href: "/ngos", label: "NGOs" },
    { href: "/donate", label: "Donate" },
    { href: "/register", label: "Register NGO" },
    { href: "/spend", label: "Record Spend" },
  ];

  const isLocal = chainId === 31337;

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    router.push("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center glow-sm"
            style={{ background: "linear-gradient(135deg, #4ade80, #a3e635)" }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5L8 1Z" fill="#050a06" fillOpacity="0.9" />
              <path d="M8 5L11 6.75V10.25L8 12L5 10.25V6.75L8 5Z" fill="#050a06" fillOpacity="0.6" />
            </svg>
          </div>
          <span className="font-display font-bold text-sm tracking-tight" style={{ color: "var(--green)" }}>
            NGO<span style={{ color: "var(--text)" }}>Chain</span>
          </span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href}
              className={`px-3 py-1.5 rounded-lg text-xs font-body transition-all duration-150 ${
                pathname === l.href
                  ? "text-[var(--green)] bg-[rgba(74,222,128,0.1)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}>
              {l.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* MetaMask connect */}
          {!isConnected ? (
            <button onClick={connect} disabled={connecting} className="btn-ghost text-xs py-1.5 px-3">
              {connecting ? "Connecting…" : "🦊 Connect Wallet"}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {!isLocal && (
                <button onClick={addLocalNetwork} className="btn-ghost text-xs py-1.5 px-3 text-yellow-400 border-yellow-400/20">
                  Switch to Local
                </button>
              )}
              <div className="tag">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)] pulse" />
                {shorten(account)}
              </div>
            </div>
          )}

          {/* User auth */}
          {!isLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn-ghost text-xs py-1.5 px-3">Login</Link>
              <Link href="/signup" className="btn-primary text-xs py-1.5 px-3">Sign Up</Link>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all hover:bg-[rgba(74,222,128,0.08)]"
                style={{ border: "1px solid var(--border)" }}>
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: "linear-gradient(135deg, #4ade80, #a3e635)", color: "#050a06" }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs text-[var(--text)] hidden md:block">{user?.name?.split(" ")[0]}</span>
                <span className="text-[var(--muted)] text-xs">▾</span>
              </button>

              {/* Dropdown */}
              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl py-1 z-50 glass"
                  style={{ border: "1px solid var(--border)" }}>
                  <div className="px-4 py-2 border-b border-[var(--border)]">
                    <p className="text-xs font-semibold">{user?.name}</p>
                    <p className="text-xs text-[var(--muted)] truncate">{user?.email}</p>
                    <span className="tag text-xs mt-1">{user?.role}</span>
                  </div>
                  <Link href="/profile" onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-[rgba(74,222,128,0.05)] transition-all">
                    👤 My Profile
                  </Link>
                  {user?.role === "ngo_admin" && (
                    <Link href="/spend" onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-[rgba(74,222,128,0.05)] transition-all">
                      📊 Record Spend
                    </Link>
                  )}
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-400 hover:bg-[rgba(248,113,113,0.05)] transition-all">
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}