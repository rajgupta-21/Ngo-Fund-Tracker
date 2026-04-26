"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import { useWeb3 } from "../../lib/Web3Context";

function DonateForm() {
  const { donate, isConnected, connect, apiUrl } = useWeb3();
  const searchParams = useSearchParams();
  const [ngos, setNgos] = useState([]);
  const [form, setForm] = useState({ ngo: searchParams.get("ngo") || "", amount: "", message: "" });
  const [status, setStatus] = useState(null); // null | "pending" | "success" | "error"
  const [txHash, setTxHash] = useState(null);
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    fetch(`${apiUrl}/api/ngos`)
      .then(r => r.json())
      .then(j => { if (j.success) setNgos(j.data); })
      .catch(console.error);
  }, [apiUrl]);

  const handleSubmit = async () => {
    if (!isConnected) { connect(); return; }
    if (!form.ngo || !form.amount || parseFloat(form.amount) <= 0) {
      setErrMsg("Please fill all fields."); return;
    }
    setStatus("pending"); setErrMsg("");
    try {
      const receipt = await donate(form.ngo, form.amount, form.message);
      setTxHash(receipt.hash);
      setStatus("success");
      setForm(f => ({ ...f, amount: "", message: "" }));
    } catch (e) {
      setErrMsg(e.reason || e.message || "Transaction failed.");
      setStatus("error");
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-8 animate-up">
        <h1 className="font-display font-800 text-3xl mb-2">Make a Donation</h1>
        <p className="text-[var(--muted)] text-sm">Send ETH directly to an NGO on the local blockchain.</p>
      </div>

      <div className="card animate-up space-y-5">
        {/* NGO selector */}
        <div>
          <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Select NGO</label>
          <select
            className="input-field"
            value={form.ngo}
            onChange={e => setForm(f => ({ ...f, ngo: e.target.value }))}>
            <option value="">Choose an NGO…</option>
            {ngos.map(n => (
              <option key={n.address} value={n.address}>{n.name} — {n.address.slice(0, 10)}…</option>
            ))}
          </select>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Amount (ETH)</label>
          <div className="relative">
            <input
              className="input-field pr-14"
              type="number" min="0" step="0.001"
              placeholder="0.01"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--muted)]">ETH</span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-1">Quick: {[0.01, 0.05, 0.1, 0.5].map(v => (
            <button key={v} onClick={() => setForm(f => ({ ...f, amount: v.toString() }))}
              className="ml-1 px-2 py-0.5 rounded text-[var(--green)] hover:bg-[rgba(74,222,128,0.1)] transition-colors font-mono">
              {v}
            </button>
          ))}</p>
        </div>

        {/* Message */}
        <div>
          <label className="block text-xs font-mono text-[var(--muted)] mb-2 uppercase tracking-widest">Message (optional)</label>
          <input
            className="input-field"
            placeholder="Leave a message for the NGO…"
            value={form.message}
            onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
        </div>

        {errMsg && (
          <div className="rounded-lg p-3 text-xs text-red-400" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)" }}>
            {errMsg}
          </div>
        )}

        {status === "success" && (
          <div className="rounded-lg p-3 text-xs" style={{ background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)", color: "var(--green)" }}>
            ✅ Donation confirmed!{txHash && <span className="block font-mono mt-1 opacity-60 truncate">Tx: {txHash}</span>}
          </div>
        )}

        <button onClick={handleSubmit} disabled={status === "pending"} className="btn-primary w-full">
          {!isConnected ? "Connect MetaMask to Donate" :
            status === "pending" ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                Confirming…
              </span>
            ) : "💚 Donate Now"}
        </button>
      </div>

      {!isConnected && (
        <p className="text-center text-xs text-[var(--muted)] mt-4">
          You need MetaMask connected to the local Hardhat network (chainId 31337)
        </p>
      )}
    </div>
  );
}

export default function DonatePage() {
  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        <Suspense fallback={<div className="text-[var(--muted)]">Loading…</div>}>
          <DonateForm />
        </Suspense>
      </main>
    </div>
  );
}
