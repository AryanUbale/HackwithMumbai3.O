'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract } from 'wagmi';
import { formatUnits, formatEther } from 'viem';
import { User, Wallet, ShieldAlert, ExternalLink, ShieldCheck, Zap, History, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { fetchUserTransactions, fetchCreators, Creator, Transaction } from '@/lib/supabase';
import { MOCK_USD_ADDRESS, MOCK_USD_ABI } from '@/lib/contract';

export default function Profile() {
  const { address: realAddress, isConnected: realIsConnected } = useAccount();
  const [isDemo, setIsDemo] = useState(false);
  const [demoBalance, setDemoBalance] = useState('500');

  useEffect(() => {
    const demoActive = localStorage.getItem('demo_mode') === 'true';
    setIsDemo(demoActive);
    if (demoActive) {
      setDemoBalance(localStorage.getItem('demo_usdm_balance') || '500');
    }
  }, []);

  const address = isDemo ? '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266' : realAddress;
  const isConnected = isDemo ? true : realIsConnected;

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);

  // Read User Mock USD Balance
  const { data: usdBalance } = useReadContract({
    address: MOCK_USD_ADDRESS,
    abi: MOCK_USD_ABI,
    functionName: 'balanceOf',
    args: address && !isDemo ? [address] : undefined,
    query: {
      enabled: !!address && !isDemo,
    }
  });

  // Fetch transactions and creator passes
  useEffect(() => {
    async function loadUserData() {
      if (!address) return;
      setLoading(true);
      try {
        const [txs, allCreators] = await Promise.all([
          fetchUserTransactions(address),
          fetchCreators(),
        ]);
        setTransactions(txs);
        setCreators(allCreators);
      } catch (err) {
        console.error('Error loading profile data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadUserData();
  }, [address]);

  // Compute stats
  const totalGasSavedEth = transactions.reduce((acc, tx) => acc + Number(tx.gas_saved_eth || 0), 0);
  const ethPriceUSD = 3200; // Mock ETH price for conversion
  const totalGasSavedUSD = totalGasSavedEth * ethPriceUSD;
  const passesOwnedCount = transactions.length;

  // Helper to match transaction to creator pass
  const getPassDetails = (passId: number) => {
    return creators.find((c) => c.pass_id === passId);
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="flex flex-col min-h-screen relative">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 border-b border-white/5 pb-8">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 bg-violet-600/10 border border-violet-500/20 text-violet-400 rounded-2xl flex items-center justify-center">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white">Your Profile</h1>
              <p className="text-sm font-mono text-slate-400 mt-1 select-all">
                {address || 'Not Connected'}
              </p>
            </div>
          </div>

          {/* Connected Balances */}
          {isConnected && (
            <div className="flex gap-4">
              <Card className="py-2.5 px-4 bg-slate-950/40 border-white/5 flex items-center gap-3">
                <Wallet className="h-4 w-4 text-cyan-400" />
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Mock USD Balance</span>
                  <span className="text-sm font-bold text-white font-mono">
                    {isDemo 
                      ? Number(demoBalance).toFixed(2) 
                      : (usdBalance !== undefined ? Number(formatUnits(usdBalance as bigint, 18)).toFixed(2) : '0.00')} USDM
                  </span>
                </div>
              </Card>
            </div>
          )}
        </div>

        {!isConnected ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl bg-slate-950/20 max-w-lg mx-auto">
            <ShieldAlert className="h-12 w-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Connect Your Wallet</h3>
            <p className="text-sm text-slate-400 mb-6">
              Connect your wallet to inspect your owned passes and gas savings logs.
            </p>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 text-violet-500 animate-spin" />
            <span className="text-sm text-slate-400">Loading profile statistics...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            
            {/* Stats Dashboard Widgets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <Card glow className="bg-slate-950/40 border-white/5 p-6 flex flex-col gap-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Total Gas Saved (ETH)
                </span>
                <span className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400 font-mono">
                  {totalGasSavedEth.toFixed(4)} ETH
                </span>
                <span className="text-xs text-slate-500">Gasless UGF Routing</span>
              </Card>

              <Card glow className="bg-slate-950/40 border-white/5 p-6 flex flex-col gap-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Total Gas Saved (USD)
                </span>
                <span className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 font-mono">
                  ${totalGasSavedUSD.toFixed(2)} USD
                </span>
                <span className="text-xs text-slate-500">Estimating @ $3,200/ETH</span>
              </Card>

              <Card className="bg-slate-950/40 border-white/5 p-6 flex flex-col gap-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Passes Owned
                </span>
                <span className="text-3xl font-extrabold text-white font-mono">
                  {passesOwnedCount} passes
                </span>
                <span className="text-xs text-slate-500">Access NFTs Minted</span>
              </Card>
            </div>

            {/* Main Grid: Owned Passes vs Transaction Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Owned Passes Column */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-violet-500" />
                  Your Access Passes
                </h3>
                
                {transactions.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl bg-slate-950/20 text-sm text-slate-400">
                    You do not own any creator passes yet. Go to the{' '}
                    <a href="/explore" className="text-violet-400 hover:underline">
                      Explore Directory
                    </a>{' '}
                    to mint one gaslessly.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {transactions.map((tx) => {
                      const pass = getPassDetails(tx.pass_id);
                      if (!pass) return null;
                      return (
                        <Card key={tx.id} className="p-4 bg-slate-950/50 border-white/5 flex gap-4 items-center">
                          <img src={pass.image_url} alt={pass.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                          <div className="min-w-0 flex-grow">
                            <h4 className="text-sm font-bold text-white truncate">{pass.title}</h4>
                            <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                              Pass ID: #{pass.pass_id}
                            </span>
                            <span className="text-xs text-cyan-400 font-semibold block mt-1">
                              {pass.price === 0 ? 'Free Mint' : `${pass.price} USDM`}
                            </span>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Transaction Logs Column */}
              <div className="lg:col-span-1 flex flex-col gap-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <History className="h-5 w-5 text-violet-500" />
                  Transaction Log
                </h3>

                {transactions.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-white/10 rounded-2xl bg-slate-950/20 text-xs text-slate-500">
                    No transactions recorded on this account yet.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {transactions.map((tx) => {
                      const pass = getPassDetails(tx.pass_id);
                      return (
                        <div
                          key={tx.id}
                          className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="text-slate-300 font-semibold block truncate">
                              Minted {pass ? pass.title : `Pass #${tx.pass_id}`}
                            </span>
                            <span className="text-[10px] text-slate-500 mt-0.5 block">
                              {tx.timestamp ? new Date(tx.timestamp).toLocaleString() : 'Recent transaction'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5 flex-shrink-0">
                            <div className="text-right">
                              <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-0.5">
                                <Zap className="h-2.5 w-2.5 text-emerald-400 fill-emerald-400" />
                                Gas Saved
                              </span>
                              <span className="text-[10px] font-mono text-slate-400 block">
                                ~{tx.gas_saved_eth} ETH
                              </span>
                            </div>
                            <a
                              href={`https://sepolia.basescan.org/tx/${tx.tx_hash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white rounded-lg transition-colors"
                              title="View on BaseScan"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
