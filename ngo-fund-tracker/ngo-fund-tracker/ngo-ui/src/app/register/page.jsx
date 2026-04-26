"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { useWeb3 } from "../../lib/Web3Context";
import { useAuth } from "../../lib/AuthContext";

export default function RegisterPage() {
  const { registerNGO, isConnected, connect, account } = useWeb3();
  const { user, isLoggedIn } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", description: "" });
  const [status, setStatus] = useState(null);
  const [errMsg, setErrMsg] = useState("");

  // ── Block donors ───────────────────────────────────────────────────────────
  if (isLoggedIn && user?.role === "donor") {
    return (
      <div className="relative z-10 min-h-screen">
        <Navbar />
        <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
          <div className="max-w-lg mx-auto animate-up">
            <div className="card text-center py-12">
              <div className="text-5xl mb-4">🚫</div>
              <h2 className="font-display font-extrabold text-xl mb-2">Access Denied</h2>
              <p className="text-[var(--muted)] text-sm mb-2">
                Your account is registered as a <span className="tag">donor</span>
              </p>
              <p className="text-[var(--muted)] text-sm mb-6">
                Only accounts with the <span style={{ color: "var(--green)" }}>NGO Admin</span> role can register an NGO.
              </p>
              <div className="h-px mb-6" style={{ background: "var(--border)" }} />
              <p className="text-xs text-[var(--muted)] mb-4">
                Want to register an NGO? Create a new account with the{" "}
                <strong style={{ color: "var(--green)" }}>NGO Admin</strong> role and a different wallet address.
              </p>
              <div className="flex flex-col gap-3 items-center">
                <Link href="/signup" className="btn-primary text-xs w-full max-w-xs text-center">
                  Create NGO Admin Account
                </Link>
                <Link href="/donate" className="btn-ghost text-xs w-full max-w-xs text-center">
                  💚 Go Donate Instead
                </Link>
                <Link href="/" className="text-xs text-[var(--muted)] hover:text-[var(--green)] transition-colors mt-1">
                  ← Back to Dashboard
                </Link>
              </div>
            </div>
            <div className="card mt-4">
              <h3 className="font-display font-semibold text-sm mb-3">Why this restriction?</h3>
              <div className="space-y-2 text-xs text-[var(--muted)]">
                {[
                  "Donors and NGO Admins have different roles in the system",
                  "An NGO Admin is responsible for fund transparency and reporting",
                  "Each wallet address can only be linked to one account type",
                  "This prevents conflicts of interest on the blockchain",
                ].map((s, i) => (
                  <div key={i} className="flex gap-2">
                    <span style={{ color: "var(--green)" }}>→</span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ── Block non-logged-in users ──────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <div className="relative z-10 min-h-screen">
        <Navbar />
        <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
          <div className="max-w-lg mx-auto animate-up">
            <div className="card text-center py-12">
              <div className="text-5xl mb-4">🔐</div>
              <h2 className="font-display font-extrabold text-xl mb-2">Login Required</h2>
              <p className="text-[var(--muted)] text-sm mb-6">
                You must be logged in as an <span style={{ color: "var(--green)" }}>NGO Admin</span> to register an NGO.
              </p>
              <div className="flex flex-col gap-3 items-center">
                <Link href="/login" className="btn-primary text-xs w-full max-w-xs text-center">Login to Your Account</Link>
                <Link href="/signup" className="btn-ghost text-xs w-full max-w-xs text-center">Create NGO Admin Account</Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ── NGO Admin — registration form ─────────────────────────────────────────
  const handleSubmit = async () => {
    if (!isConnected) { connect(); return; }
    if (!form.name.trim()) { setErrMsg("Name is required."); return; }
    setStatus("pending"); setErrMsg("");
    try {
      await registerNGO(form.name.trim(), form.description.trim());
      setStatus("success");
      setTimeout(() => router.push(`/ngos/${account}`), 1500);
    } catch (e) {
      setErrMsg(e.reason || e.message || "Registration failed.");
      setStatus("error");
    }
  };

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        <div className="max-w-lg mx-auto">
          <div className="mb-8 animate-up">
            <h1 className="font-display font-extrabold text-3xl mb-2">Register Your NGO</h1>
            <p className="text-[var(--muted)] text-sm">Your connected wallet address will be the NGO's on-chain identity.</p>
          </div>

          {/* Logged in as */}
          <div className="card mb-4 animate-up">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--muted)] font-mono uppercase tracking-widest mb-1">Logged in as</p>
                <p className="text-sm font-semibold">{user?.name}</p>
                <p className="text-xs text-[var(--muted)]">{user?.email}</p>
              </div>
              <span className="tag">ngo_admin ✅</span>
            </div>
          </div>

          {account ? (
            <div className="card mb-6 animate-up">
              <p className="text-xs text-[var(--muted)] mb-1 font-mono uppercase tracking-widest">Your Wallet (NGO Address)</p>
              <p className="font-mono text-sm" style={{ color: "var(--green)" }}>{account}</p>
            </div>
          ) : (
            <div className="card mb-6 animate-up">
              <p className="text-xs text-yellow-400">⚠ Connect MetaMask to get your wallet address</p>
            </div>
          )}

          <div className="card animate-up space-y-5">
            <div>
              <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">NGO Name *</label>
              <input
                className="input-field"
                placeholder="e.g. Green Earth Foundation"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Description</label>
              <textarea
                className="input-field resize-none"
                rows={4}
                placeholder="Briefly describe your organisation's mission…"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>

            {errMsg && (
              <div className="rounded-lg p-3 text-xs text-red-400" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)" }}>
                {errMsg}
              </div>
            )}

            {status === "success" && (
              <div className="rounded-lg p-3 text-xs" style={{ background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)", color: "var(--green)" }}>
                ✅ NGO registered! Redirecting…
              </div>
            )}

            <button onClick={handleSubmit} disabled={status === "pending"} className="btn-primary w-full">
              {!isConnected ? "Connect MetaMask First" :
                status === "pending" ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                    Registering on-chain…
                  </span>
                ) : "🏛 Register NGO"}
            </button>
          </div>

          <div className="mt-6 card animate-up">
            <h3 className="font-display font-semibold text-sm mb-3">How it works</h3>
            <div className="space-y-2 text-xs text-[var(--muted)]">
              {[
                "Your wallet address becomes your NGO's permanent on-chain ID",
                "Once registered, donors can send ETH directly to your NGO",
                "You can record spending to maintain full transparency",
                "All transactions are publicly visible on the blockchain",
              ].map((s, i) => (
                <div key={i} className="flex gap-2">
                  <span style={{ color: "var(--green)" }}>→</span>
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}