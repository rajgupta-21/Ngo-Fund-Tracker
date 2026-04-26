"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../lib/AuthContext";

export default function ProfilePage() {
  const { user, isLoggedIn, logout } = useAuth();
  const router = useRouter();

  if (!isLoggedIn) {
    return (
      <div className="relative z-10 min-h-screen">
        <Navbar />
        <main className="max-w-7xl mx-auto px-6 pt-28 text-center">
          <p className="text-[var(--muted)] mb-4">You need to be logged in to view this page.</p>
          <button onClick={() => router.push("/login")} className="btn-primary">Go to Login</button>
        </main>
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-28 pb-20">
        <div className="mb-8 animate-up">
          <h1 className="font-display font-extrabold text-3xl mb-1">My Profile</h1>
          <p className="text-[var(--muted)] text-sm">Your account details</p>
        </div>

        {/* Profile card */}
        <div className="card animate-up mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold glow-sm"
              style={{ background: "linear-gradient(135deg, #4ade80, #a3e635)", color: "#050a06" }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display font-bold text-xl">{user?.name}</h2>
              <p className="text-[var(--muted)] text-sm">{user?.email}</p>
              <span className="tag mt-1">{user?.role}</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {[
              { label: "Full Name", value: user?.name },
              { label: "Email", value: user?.email },
              { label: "Role", value: user?.role },
              { label: "Wallet Address", value: user?.walletAddress ? `${user.walletAddress.slice(0, 16)}…` : "Not linked" },
              { label: "Member Since", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—" },
              { label: "Account Status", value: "Active" },
            ].map(item => (
              <div key={item.label} className="p-3 rounded-lg" style={{ background: "rgba(74,222,128,0.03)", border: "1px solid var(--border)" }}>
                <p className="text-xs text-[var(--muted)] mb-1 font-mono uppercase tracking-widest">{item.label}</p>
                <p className="text-sm font-mono" style={{ color: "var(--text)" }}>{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Wallet */}
        {user?.walletAddress && (
          <div className="card animate-up mb-6">
            <h3 className="font-display font-semibold mb-3">Linked Wallet</h3>
            <div className="flex items-center gap-3 p-3 rounded-lg" style={{ background: "rgba(74,222,128,0.05)", border: "1px solid var(--border)" }}>
              <span className="text-xl">🦊</span>
              <div>
                <p className="font-mono text-xs" style={{ color: "var(--green)" }}>{user.walletAddress}</p>
                <p className="text-xs text-[var(--muted)] mt-0.5">MetaMask Wallet</p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 animate-up">
          {user?.role === "donor" && (
            <button onClick={() => router.push("/donate")} className="btn-primary text-xs">
              💚 Make a Donation
            </button>
          )}
          {user?.role === "ngo_admin" && (
            <button onClick={() => router.push("/spend")} className="btn-primary text-xs">
              📊 Record Spend
            </button>
          )}
          <button onClick={() => { logout(); router.push("/login"); }}
            className="btn-ghost text-xs text-red-400 border-red-400/20">
            🚪 Logout
          </button>
        </div>
      </main>
    </div>
  );
}