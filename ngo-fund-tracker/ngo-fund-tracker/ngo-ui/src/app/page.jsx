"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import { useWeb3 } from "../lib/Web3Context";

function StatCard({ label, value, sub, icon }) {
  return (
    <div className="card animate-up">
      <div className="flex items-start justify-between mb-3">
        <span className="text-[var(--muted)] text-xs font-mono uppercase tracking-widest">{label}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <div className="stat-number">{value}</div>
      {sub && <p className="text-[var(--muted)] text-xs mt-1">{sub}</p>}
    </div>
  );
}

function NGOCard({ ngo }) {
  const pct = ngo.totalReceived > 0
    ? Math.round((parseFloat(ngo.totalSpent) / parseFloat(ngo.totalReceived)) * 100)
    : 0;
  return (
    <Link href={`/ngos/${ngo.address}`}>
      <div className="card hover:glow-sm cursor-pointer animate-up">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-display font-600 text-sm">{ngo.name}</h3>
            <p className="text-[var(--muted)] text-xs mt-0.5 font-mono">{ngo.address.slice(0, 10)}…</p>
          </div>
          <span className="tag">{parseFloat(ngo.balance).toFixed(4)} ETH</span>
        </div>
        <p className="text-[var(--muted)] text-xs mb-4 line-clamp-2">{ngo.description || "No description."}</p>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--muted)]">Funds used</span>
            <span style={{ color: "var(--green)" }}>{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(74,222,128,0.1)" }}>
            <div className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, background: "linear-gradient(90deg, #4ade80, #a3e635)" }} />
          </div>
          <div className="flex justify-between text-xs text-[var(--muted)]">
            <span>Received: {parseFloat(ngo.totalReceived).toFixed(4)} ETH</span>
            <span>Spent: {parseFloat(ngo.totalSpent).toFixed(4)} ETH</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { apiUrl, account, isConnected } = useWeb3();
  const [stats, setStats] = useState(null);
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, nRes] = await Promise.all([
          fetch(`${apiUrl}/api/stats`),
          fetch(`${apiUrl}/api/ngos`),
        ]);
        const sJson = await sRes.json();
        const nJson = await nRes.json();
        if (sJson.success) setStats(sJson.data);
        if (nJson.success) setNgos(nJson.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [apiUrl]);

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        {/* Hero */}
        <div className="mb-14 animate-up">
          <div className="tag mb-4">⛓ Local Blockchain · Hardhat + MetaMask</div>
          <h1 className="font-display font-800 text-4xl md:text-5xl leading-tight mb-4">
            Transparent Fund Tracking<br />
            <span style={{ background: "linear-gradient(135deg, #4ade80, #a3e635)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              On-Chain
            </span>
          </h1>
          <p className="text-[var(--muted)] text-base max-w-lg">
            Every donation and spend is recorded on an immutable local Ethereum blockchain. 
          </p>
          {!isConnected && (
            <p className="mt-4 text-yellow-400 text-xs font-mono">
              ⚠ Connect MetaMask to interact with the blockchain
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="card animate-pulse h-24" style={{ background: "rgba(10,26,12,0.5)" }} />
            ))
          ) : (
            <>
              <StatCard label="NGOs" value={stats?.totalNGOs ?? "0"} icon="🏛" />
              <StatCard label="Donations" value={stats?.totalDonations ?? "0"} icon="💚" />
              <StatCard label="Spends" value={stats?.totalSpends ?? "0"} icon="📊" />
              <StatCard label="Volume" value={`${parseFloat(stats?.totalVolume ?? 0).toFixed(3)}`} sub="ETH total" icon="⟠" />
            </>
          )}
        </div>

        {/* Quick actions */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          {[
            { href: "/donate", icon: "💚", title: "Make a Donation", desc: "Send ETH directly to a verified NGO on-chain." },
            { href: "/register", icon: "🏛", title: "Register Your NGO", desc: "Register your organisation to receive transparent donations." },
            { href: "/spend", icon: "📊", title: "Record a Spend", desc: "NGO admins can log spending against received funds." },
          ].map((a) => (
            <Link key={a.href} href={a.href}>
              <div className="card hover:glow cursor-pointer group animate-up">
                <div className="text-2xl mb-3">{a.icon}</div>
                <h3 className="font-display font-600 text-sm mb-1 group-hover:text-[var(--green)] transition-colors">{a.title}</h3>
                <p className="text-[var(--muted)] text-xs">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* NGO list */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-700 text-lg">Registered NGOs</h2>
            <Link href="/ngos" className="text-xs text-[var(--muted)] hover:text-[var(--green)] transition-colors">View all →</Link>
          </div>
          {loading ? (
            <div className="text-[var(--muted)] text-sm">Loading…</div>
          ) : ngos.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-[var(--muted)] text-sm">No NGOs registered yet.</p>
              <Link href="/register" className="btn-primary inline-block mt-4 text-xs">Register First NGO</Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ngos.slice(0, 6).map((n) => <NGOCard key={n.address} ngo={n} />)}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
