'use client';

import { useState, useEffect } from 'react';
import { BarChart2, Zap, Users, Coins, TrendingUp, RefreshCw, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { fetchGlobalStats, fetchCreators, fetchCreators as fetchAllTxs, GlobalStats, Creator } from '@/lib/supabase';

export default function Analytics() {
  const [stats, setStats] = useState<GlobalStats>({
    totalTransactions: 0,
    totalUsers: 0,
    totalGasSavedEth: 0,
    totalVolumeUSD: 0,
  });
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    async function loadStats() {
      setLoading(true);
      try {
        const [globalStats, creatorList] = await Promise.all([
          fetchGlobalStats(),
          fetchCreators()
        ]);
        setStats(globalStats);
        setCreators(creatorList);
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [refreshTrigger]);

  const ethPriceUSD = 3200; // Mock ETH price for analytics display

  return (
    <div className="flex flex-col min-h-screen relative">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-xl">
              <BarChart2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white">Platform Analytics</h1>
              <p className="text-sm text-slate-400 mt-1">
                Real-time metrics tracking gasless transactions and volume on Base Sepolia.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="flex items-center gap-2 self-start sm:self-auto"
            onClick={() => setRefreshTrigger(prev => prev + 1)}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Analytics
          </Button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 text-violet-500 animate-spin" />
            <span className="text-sm text-slate-400">Aggregating global stats...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            
            {/* Global Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Stat 1: Gasless Transactions */}
              <Card glow className="bg-slate-950/40 border-white/5 flex flex-col gap-3">
                <div className="p-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-lg w-fit">
                  <Zap className="h-5 w-5 fill-violet-400/20 animate-pulse" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
                    Gasless Mints
                  </span>
                  <span className="text-3xl font-extrabold text-white font-mono">
                    {stats.totalTransactions}
                  </span>
                  <span className="text-xs text-slate-500 block mt-1">Transactions Routed via UGF</span>
                </div>
              </Card>

              {/* Stat 2: Users Onboarded */}
              <Card glow className="bg-slate-950/40 border-white/5 flex flex-col gap-3">
                <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-lg w-fit">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
                    Users Onboarded
                  </span>
                  <span className="text-3xl font-extrabold text-white font-mono">
                    {stats.totalUsers}
                  </span>
                  <span className="text-xs text-slate-500 block mt-1">Unique wallet addresses</span>
                </div>
              </Card>

              {/* Stat 3: Gas Saved */}
              <Card glow className="bg-slate-950/40 border-white/5 flex flex-col gap-3">
                <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg w-fit">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
                    Total Gas Saved
                  </span>
                  <span className="text-3xl font-extrabold text-emerald-400 font-mono">
                    ${(stats.totalGasSavedEth * ethPriceUSD).toFixed(2)} USD
                  </span>
                  <span className="text-xs text-slate-500 block mt-1">
                    ~{stats.totalGasSavedEth.toFixed(4)} ETH saved (@ $3,200)
                  </span>
                </div>
              </Card>

              {/* Stat 4: Mock USD Volume */}
              <Card glow className="bg-slate-950/40 border-white/5 flex flex-col gap-3">
                <div className="p-2 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-lg w-fit">
                  <Coins className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
                    Mock USD Volume
                  </span>
                  <span className="text-3xl font-extrabold text-pink-400 font-mono">
                    {stats.totalVolumeUSD.toFixed(2)} USDM
                  </span>
                  <span className="text-xs text-slate-500 block mt-1">Processed in membership fees</span>
                </div>
              </Card>

            </div>

            {/* Analytics Extra Info Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Creator leaderboard */}
              <Card className="lg:col-span-2 bg-slate-950/20 border-white/5">
                <h3 className="text-lg font-bold text-white mb-6">Popular Creator Rankings</h3>
                <div className="flex flex-col gap-4">
                  {creators.slice(0, 5).map((c, idx) => (
                    <div
                      key={c.pass_id}
                      className="flex items-center justify-between border-b border-white/5 pb-4 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="text-sm font-bold text-slate-500 font-mono">
                          #{(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <img
                          src={c.image_url}
                          alt={c.title}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="text-sm font-bold text-white truncate block">{c.title}</span>
                          <span className="text-xs text-slate-500 font-mono truncate block">
                            {c.wallet_address}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-xs font-semibold text-slate-300 block">
                          {c.price === 0 ? 'Free' : `${c.price} USDM`}
                        </span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">
                          ID: #{c.pass_id}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Protocol info */}
              <Card className="lg:col-span-1 bg-slate-950/20 border-white/5 flex flex-col gap-6">
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">UGF Bridge Protocol</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    The Universal Gas Framework coordinates transaction settlement across chains. When users execute transactions here on Base Sepolia, UGF uses local `TYI_MOCK_USD` stablecoins to sponsor the execution of the final payload on-chain.
                  </p>
                </div>

                <div className="border-t border-white/5 pt-6 flex flex-col gap-3">
                  <h4 className="text-sm font-bold text-white">Base Sepolia Details</h4>
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Chain ID</span>
                    <span className="text-slate-200">84532</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Currency</span>
                    <span className="text-slate-200">ETH</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">UGF Faucet Token</span>
                    <span className="text-slate-200">TYI_MOCK_USD</span>
                  </div>
                </div>

                <div className="bg-violet-600/10 border border-violet-500/20 rounded-xl p-3.5 text-center text-xs text-violet-300 leading-relaxed">
                  ⚡ <strong>100% Gas Free onboarding</strong> for users who have stablecoins but no native gas tokens.
                </div>
              </Card>

            </div>

          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
