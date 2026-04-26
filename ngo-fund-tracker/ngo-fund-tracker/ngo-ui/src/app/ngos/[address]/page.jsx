"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "../../../components/Navbar";
import { useWeb3 } from "../../../lib/Web3Context";

function TxRow({ label, amount, meta, time }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[var(--border)] last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm truncate">{label}</p>
        {meta && <p className="text-xs text-[var(--muted)] truncate">{meta}</p>}
      </div>
      <div className="text-right ml-4">
        <p className="font-mono text-sm" style={{ color: "var(--green)" }}>{amount} ETH</p>
        <p className="text-xs text-[var(--muted)]">{time}</p>
      </div>
    </div>
  );
}

export default function NGODetail() {
  const { address } = useParams();
  const { apiUrl } = useWeb3();
  const [ngo, setNgo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("donations");

  useEffect(() => {
    fetch(`${apiUrl}/api/ngos/${address}`)
      .then(r => r.json())
      .then(j => { if (j.success) setNgo(j.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [address, apiUrl]);

  if (loading) return (
    <div className="relative z-10 min-h-screen"><Navbar />
      <main className="max-w-4xl mx-auto px-6 pt-28">
        <div className="card animate-pulse h-48" />
      </main>
    </div>
  );

  if (!ngo) return (
    <div className="relative z-10 min-h-screen"><Navbar />
      <main className="max-w-4xl mx-auto px-6 pt-28 text-center">
        <p className="text-[var(--muted)]">NGO not found.</p>
        <Link href="/ngos" className="btn-ghost mt-4 inline-block">← Back</Link>
      </main>
    </div>
  );

  const pct = parseFloat(ngo.totalReceived) > 0
    ? Math.round((parseFloat(ngo.totalSpent) / parseFloat(ngo.totalReceived)) * 100)
    : 0;

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 pt-28 pb-20">
        <Link href="/ngos" className="text-xs text-[var(--muted)] hover:text-[var(--green)] transition-colors mb-6 block">← All NGOs</Link>

        {/* Header */}
        <div className="card mb-6 animate-up">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="font-display font-800 text-2xl">{ngo.name}</h1>
              <p className="font-mono text-xs text-[var(--muted)] mt-1">{ngo.address}</p>
            </div>
            <Link href={`/donate?ngo=${ngo.address}`} className="btn-primary text-xs">Donate</Link>
          </div>
          <p className="text-[var(--muted)] text-sm mb-6">{ngo.description || "No description provided."}</p>

          <div className="grid grid-cols-3 gap-4 mb-4">
            {[
              { l: "Total Received", v: `${parseFloat(ngo.totalReceived).toFixed(4)} ETH` },
              { l: "Total Spent", v: `${parseFloat(ngo.totalSpent).toFixed(4)} ETH` },
              { l: "Balance", v: `${parseFloat(ngo.balance).toFixed(4)} ETH` },
            ].map(s => (
              <div key={s.l} className="text-center p-3 rounded-lg" style={{ background: "rgba(74,222,128,0.05)", border: "1px solid var(--border)" }}>
                <p className="text-xs text-[var(--muted)] mb-1">{s.l}</p>
                <p className="font-mono text-sm" style={{ color: "var(--green)" }}>{s.v}</p>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--muted)]">Funds utilisation</span>
              <span style={{ color: "var(--green)" }}>{pct}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(74,222,128,0.1)" }}>
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#4ade80,#a3e635)" }} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {["donations", "spends"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-xs font-mono capitalize transition-all ${tab === t ? "bg-[rgba(74,222,128,0.15)] text-[var(--green)] border border-[rgba(74,222,128,0.3)]" : "text-[var(--muted)] hover:text-[var(--text)]"}`}>
              {t} ({t === "donations" ? ngo.donations.length : ngo.spends.length})
            </button>
          ))}
        </div>

        <div className="card animate-up">
          {tab === "donations" ? (
            ngo.donations.length === 0 ? (
              <p className="text-[var(--muted)] text-sm text-center py-8">No donations yet.</p>
            ) : (
              ngo.donations.map(d => (
                <TxRow key={d.id}
                  label={d.message || "Anonymous donation"}
                  meta={`From: ${d.donor.slice(0, 12)}…`}
                  amount={parseFloat(d.amount).toFixed(6)}
                  time={new Date(d.timestamp).toLocaleDateString()} />
              ))
            )
          ) : (
            ngo.spends.length === 0 ? (
              <p className="text-[var(--muted)] text-sm text-center py-8">No spends recorded.</p>
            ) : (
              ngo.spends.map(s => (
                <TxRow key={s.id}
                  label={s.description}
                  meta={`Category: ${s.category}`}
                  amount={parseFloat(s.amount).toFixed(6)}
                  time={new Date(s.timestamp).toLocaleDateString()} />
              ))
            )
          )}
        </div>
      </main>
    </div>
  );
}
