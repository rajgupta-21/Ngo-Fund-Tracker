"use client";
import { useState } from "react";
import Navbar from "../../components/Navbar";
import { useWeb3 } from "../../lib/Web3Context";

const CATEGORIES = ["Operations", "Programmes", "Salaries", "Infrastructure", "Medical", "Education", "Relief", "Other"];

export default function SpendPage() {
  const { recordSpend, isConnected, connect, account, apiUrl } = useWeb3();
  const [form, setForm] = useState({ amount: "", description: "", category: "" });
  const [status, setStatus] = useState(null);
  const [errMsg, setErrMsg] = useState("");
  const [txHash, setTxHash] = useState(null);
  const [ngoInfo, setNgoInfo] = useState(null);

  // Load NGO info for the connected wallet
  const loadMyNGO = async () => {
    if (!account) return;
    try {
      const res = await fetch(`${apiUrl}/api/ngos/${account}`);
      const json = await res.json();
      if (json.success) setNgoInfo(json.data);
    } catch {}
  };

  useState(() => { loadMyNGO(); }, [account]);

  const handleSubmit = async () => {
    if (!isConnected) { connect(); return; }
    if (!form.amount || parseFloat(form.amount) <= 0) { setErrMsg("Enter a valid amount."); return; }
    if (!form.description.trim()) { setErrMsg("Description is required."); return; }
    if (!form.category) { setErrMsg("Select a category."); return; }
    setStatus("pending"); setErrMsg("");
    try {
      const receipt = await recordSpend(form.amount, form.description.trim(), form.category);
      setTxHash(receipt.hash);
      setStatus("success");
      setForm({ amount: "", description: "", category: "" });
      loadMyNGO();
    } catch (e) {
      setErrMsg(e.reason || e.message || "Transaction failed.");
      setStatus("error");
    }
  };

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        <div className="max-w-lg mx-auto">
          <div className="mb-8 animate-up">
            <h1 className="font-display font-800 text-3xl mb-2">Record a Spend</h1>
            <p className="text-[var(--muted)] text-sm">NGO admins can log spending against received funds for public transparency.</p>
          </div>

          {ngoInfo ? (
            <div className="card mb-6 animate-up">
              <p className="text-xs text-[var(--muted)] mb-1 font-mono uppercase tracking-widest">Your NGO</p>
              <p className="font-display font-600">{ngoInfo.name}</p>
              <div className="grid grid-cols-2 gap-4 mt-3 text-xs">
                <div>
                  <p className="text-[var(--muted)]">Available Balance</p>
                  <p className="font-mono mt-0.5" style={{ color: "var(--green)" }}>{parseFloat(ngoInfo.balance).toFixed(6)} ETH</p>
                </div>
                <div>
                  <p className="text-[var(--muted)]">Total Spent</p>
                  <p className="font-mono mt-0.5" style={{ color: "var(--accent)" }}>{parseFloat(ngoInfo.totalSpent).toFixed(6)} ETH</p>
                </div>
              </div>
            </div>
          ) : isConnected ? (
            <div className="card mb-6 animate-up">
              <p className="text-xs text-[var(--muted)]">⚠ Your wallet is not registered as an NGO. <a href="/register" style={{ color: "var(--green)" }}>Register first →</a></p>
            </div>
          ) : null}

          <div className="card animate-up space-y-5">
            <div>
              <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Amount (ETH) *</label>
              <div className="relative">
                <input
                  className="input-field pr-14"
                  type="number" min="0" step="0.0001"
                  placeholder="0.005"
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--muted)]">ETH</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Category *</label>
              <div className="grid grid-cols-4 gap-2">
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => setForm(f => ({ ...f, category: c }))}
                    className={`py-2 px-2 rounded-lg text-xs transition-all ${form.category === c ? "text-[var(--green)] border border-[rgba(74,222,128,0.4)] bg-[rgba(74,222,128,0.1)]" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Description *</label>
              <textarea
                className="input-field resize-none"
                rows={3}
                placeholder="Describe what the funds were used for…"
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
                ✅ Spend recorded on-chain!{txHash && <span className="block font-mono mt-1 opacity-60 truncate">Tx: {txHash}</span>}
              </div>
            )}

            <button onClick={handleSubmit} disabled={status === "pending"} className="btn-primary w-full">
              {!isConnected ? "Connect MetaMask First" :
                status === "pending" ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                    Recording on-chain…
                  </span>
                ) : "📊 Record Spend"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
