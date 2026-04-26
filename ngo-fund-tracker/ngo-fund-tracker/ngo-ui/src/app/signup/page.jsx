"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/AuthContext";
import { useWeb3 } from "../../lib/Web3Context";

export default function SignupPage() {
  const { register } = useAuth();
  const { account, isConnected, connect } = useWeb3();
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    walletAddress: "",
    role: "donor",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Auto-fill wallet from MetaMask
  const fillWallet = async () => {
    if (!isConnected) await connect();
    if (account) setForm(f => ({ ...f, walletAddress: account }));
  };

  const handleSubmit = async () => {
    setError("");

    // Validation
    if (!form.name || !form.email || !form.password || !form.walletAddress) {
      setError("All fields are required."); return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match."); return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters."); return;
    }
    if (!form.walletAddress.startsWith("0x") || form.walletAddress.length !== 42) {
      setError("Invalid wallet address."); return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        walletAddress: form.walletAddress,
        role: form.role,
      });
      setSuccess(true);
      setTimeout(() => router.push("/"), 1500);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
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
          <h1 className="font-display font-extrabold text-2xl">Create Account</h1>
          <p className="text-[var(--muted)] text-sm mt-1">Join NGOChain today</p>
        </div>

        <div className="card space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Full Name *</label>
            <input
              className="input-field"
              placeholder="John Doe"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Email *</label>
            <input
              className="input-field"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            />
          </div>

          {/* Wallet Address */}
          <div>
            <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">
              Wallet Address *
            </label>
            <div className="flex gap-2">
              <input
                className="input-field"
                placeholder="0x..."
                value={form.walletAddress}
                onChange={e => setForm(f => ({ ...f, walletAddress: e.target.value }))}
              />
              <button onClick={fillWallet} className="btn-ghost text-xs px-3 whitespace-nowrap">
                🦊 Auto-fill
              </button>
            </div>
            <p className="text-xs text-[var(--muted)] mt-1">Click Auto-fill to use your MetaMask address</p>
          </div>

          {/* Role */}
          <div>
            <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">I am a *</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: "donor", label: "💚 Donor", desc: "I want to donate" },
                { value: "ngo_admin", label: "🏛 NGO Admin", desc: "I manage an NGO" },
              ].map(r => (
                <button key={r.value} onClick={() => setForm(f => ({ ...f, role: r.value }))}
                  className={`p-3 rounded-lg text-left transition-all ${
                    form.role === r.value
                      ? "border border-[rgba(74,222,128,0.4)] bg-[rgba(74,222,128,0.1)]"
                      : "border border-[var(--border)] hover:border-[rgba(74,222,128,0.2)]"
                  }`}>
                  <p className="text-sm">{r.label}</p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Password *</label>
            <input
              className="input-field"
              type="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Confirm Password *</label>
            <input
              className="input-field"
              type="password"
              placeholder="Repeat password"
              value={form.confirmPassword}
              onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
            />
          </div>

          {error && (
            <div className="rounded-lg p-3 text-xs text-red-400" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)" }}>
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg p-3 text-xs" style={{ background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)", color: "var(--green)" }}>
              ✅ Account created! Redirecting…
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                Creating account…
              </span>
            ) : "Create Account"}
          </button>

          <p className="text-center text-xs text-[var(--muted)]">
            Already have an account?{" "}
            <Link href="/login" style={{ color: "var(--green)" }} className="hover:underline">
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}