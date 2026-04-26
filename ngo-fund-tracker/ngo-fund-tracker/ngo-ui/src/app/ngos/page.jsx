"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { useWeb3 } from "../../lib/Web3Context";

export default function NGOsPage() {
  const { apiUrl } = useWeb3();
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${apiUrl}/api/ngos`)
      .then(r => r.json())
      .then(j => { if (j.success) setNgos(j.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [apiUrl]);

  const filtered = ngos.filter(n =>
    n.name.toLowerCase().includes(search.toLowerCase()) ||
    n.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        <div className="flex items-center justify-between mb-8 animate-up">
          <div>
            <h1 className="font-display font-800 text-3xl mb-1">All NGOs</h1>
            <p className="text-[var(--muted)] text-sm">{ngos.length} registered organisations</p>
          </div>
          <Link href="/register" className="btn-primary text-xs">+ Register NGO</Link>
        </div>

        <div className="mb-6 animate-up">
          <input
            className="input-field max-w-md"
            placeholder="Search by name or address…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="card animate-pulse h-44" style={{ background: "rgba(10,26,12,0.5)" }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-[var(--muted)]">No NGOs found.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(ngo => {
              const pct = parseFloat(ngo.totalReceived) > 0
                ? Math.round((parseFloat(ngo.totalSpent) / parseFloat(ngo.totalReceived)) * 100)
                : 0;
              return (
                <Link key={ngo.address} href={`/ngos/${ngo.address}`}>
                  <div className="card hover:glow-sm cursor-pointer animate-up h-full">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-display font-600">{ngo.name}</h3>
                        <p className="text-[var(--muted)] text-xs font-mono mt-0.5">{ngo.address.slice(0, 14)}…</p>
                      </div>
                      <span className="tag text-xs">{parseFloat(ngo.balance).toFixed(4)} ETH</span>
                    </div>
                    <p className="text-[var(--muted)] text-xs mb-4 line-clamp-2">{ngo.description || "No description."}</p>
                    <div className="h-1 rounded-full overflow-hidden mb-2" style={{ background: "rgba(74,222,128,0.1)" }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#4ade80,#a3e635)" }} />
                    </div>
                    <div className="flex justify-between text-xs text-[var(--muted)]">
                      <span>In: {parseFloat(ngo.totalReceived).toFixed(4)} ETH</span>
                      <span>Out: {parseFloat(ngo.totalSpent).toFixed(4)} ETH</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
