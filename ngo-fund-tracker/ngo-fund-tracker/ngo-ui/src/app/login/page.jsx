"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/AuthContext";
import { useWeb3 } from "../../lib/Web3Context";

export default function LoginPage() {
  const { login, loginWithWallet } = useAuth();
  const { connect, account, isConnected } = useWeb3();
  const router = useRouter();

  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [walletLoading, setWalletLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("email"); // "email" | "wallet"

  // Login with email + password
  const handleEmailLogin = async () => {
    if (!form.email || !form.password) { setError("Please fill all fields."); return; }
    setLoading(true); setError("");
    try {
      await login({ email: form.email, password: form.password });
      router.push("/");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Login with MetaMask wallet
  const handleWalletLogin = async () => {
    setWalletLoading(true); setError("");
    try {
      // Connect MetaMask first if not connected
      if (!isConnected) await connect();
      if (!account) throw new Error("Could not get wallet address.");
      await loginWithWallet(account);
      router.push("/");
    } catch (e) {
      setError(e.message);
    } finally {
      setWalletLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
      {/* Back to home */}
      <Link href="/" className="absolute top-6 left-6 text-xs text-[var(--muted)] hover:text-[var(--green)] transition-colors">
        ← Back to Home
      </Link>

      <div className="w-full max-w-md animate-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center glow-sm"
            style={{ background: "linear-gradient(135deg, #4ade80, #a3e635)" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" fill="#050a06" fillOpacity="0.9" />
              <path d="M12 8L17 11V16L12 19L7 16V11L12 8Z" fill="#050a06" fillOpacity="0.5" />
            </svg>
          </div>
          <h1 className="font-display font-extrabold text-2xl">Welcome Back</h1>
          <p className="text-[var(--muted)] text-sm mt-1">Sign in to NGOChain</p>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-2 mb-6 p-1 rounded-lg" style={{ background: "rgba(10,26,12,0.8)", border: "1px solid var(--border)" }}>
          {["email", "wallet"].map(t => (
            <button key={t} onClick={() => { setTab(t); setError(""); }}
              className={`flex-1 py-2 rounded-md text-xs font-mono capitalize transition-all ${
                tab === t
                  ? "text-[var(--green)] bg-[rgba(74,222,128,0.15)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}>
              {t === "email" ? "📧 Email Login" : "🦊 MetaMask Login"}
            </button>
          ))}
        </div>

        <div className="card space-y-4">
          {tab === "email" ? (
            <>
              <div>
                <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Email</label>
                <input
                  className="input-field"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && handleEmailLogin()}
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Password</label>
                <input
                  className="input-field"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && handleEmailLogin()}
                />
              </div>

              {error && (
                <div className="rounded-lg p-3 text-xs text-red-400" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)" }}>
                  {error}
                </div>
              )}

              <button onClick={handleEmailLogin} disabled={loading} className="btn-primary w-full">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                    Signing in…
                  </span>
                ) : "Sign In"}
              </button>
            </>
          ) : (
            <>
              <div className="text-center py-4">
                <div className="text-4xl mb-3">🦊</div>
                <p className="text-sm text-[var(--muted)] mb-2">
                  Sign in using your MetaMask wallet address
                </p>
                <p className="text-xs text-[var(--muted)]">
                  You must have an account registered with this wallet
                </p>
              </div>

              {isConnected && account && (
                <div className="rounded-lg p-3 text-center" style={{ background: "rgba(74,222,128,0.05)", border: "1px solid var(--border)" }}>
                  <p className="text-xs text-[var(--muted)] mb-1">Connected Wallet</p>
                  <p className="font-mono text-xs" style={{ color: "var(--green)" }}>
                    {account.slice(0, 16)}…{account.slice(-6)}
                  </p>
                </div>
              )}

              {error && (
                <div className="rounded-lg p-3 text-xs text-red-400" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)" }}>
                  {error}
                  {error.includes("No account found") && (
                    <span> <Link href="/signup" style={{ color: "var(--green)" }}>Register here →</Link></span>
                  )}
                </div>
              )}

              <button onClick={handleWalletLogin} disabled={walletLoading} className="btn-primary w-full">
                {walletLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                    Connecting…
                  </span>
                ) : isConnected ? "Sign In with Connected Wallet" : "Connect MetaMask & Sign In"}
              </button>
            </>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
            <span className="text-xs text-[var(--muted)]">or</span>
            <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
          </div>

          <p className="text-center text-xs text-[var(--muted)]">
            Don't have an account?{" "}
            <Link href="/signup" style={{ color: "var(--green)" }} className="hover:underline">
              Create one →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}