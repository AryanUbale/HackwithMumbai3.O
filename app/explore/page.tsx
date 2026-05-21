'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract } from 'wagmi';
import { parseUnits, formatUnits } from 'viem';
import { Search, Coins, RefreshCw, Loader2, Info } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CreatorCard from '@/components/CreatorCard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { fetchCreators, Creator } from '@/lib/supabase';
import { MOCK_USD_ADDRESS, MOCK_USD_ABI } from '@/lib/contract';

export default function Explore() {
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

  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [faucetLoading, setFaucetLoading] = useState(false);
  const [faucetSuccess, setFaucetSuccess] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Write contract for direct faucet minting
  const { writeContractAsync } = useWriteContract();

  // Read User Mock USD Balance
  const { data: balance, refetch: refetchBalance } = useReadContract({
    address: MOCK_USD_ADDRESS,
    abi: MOCK_USD_ABI,
    functionName: 'balanceOf',
    args: address && !isDemo ? [address] : undefined,
    query: {
      enabled: !!address && !isDemo,
    }
  });

  // Fetch creators list from DB
  useEffect(() => {
    async function loadCreators() {
      setLoading(true);
      try {
        const list = await fetchCreators();
        setCreators(list);
      } catch (err) {
        console.error('Failed to load creators:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCreators();
    if (isDemo) {
      setDemoBalance(localStorage.getItem('demo_usdm_balance') || '500');
    }
  }, [refreshTrigger, isDemo]);

  // Handle USDM Faucet Mint
  const handleFaucetMint = async () => {
    if (!address) return;
    setFaucetLoading(true);
    setFaucetSuccess(false);

    if (isDemo) {
      try {
        await new Promise((r) => setTimeout(r, 1500));
        const currentBal = Number(localStorage.getItem('demo_usdm_balance') || '500');
        const newBal = currentBal + 500;
        localStorage.setItem('demo_usdm_balance', String(newBal));
        setDemoBalance(String(newBal));
        setFaucetSuccess(true);
        setTimeout(() => setFaucetSuccess(false), 5000);
      } catch (err: any) {
        console.error('Faucet error:', err);
      } finally {
        setFaucetLoading(false);
      }
      return;
    }

    try {
      // Mint 500 Mock USD tokens (dec = 18)
      const amount = parseUnits('500', 18);
      const tx = await writeContractAsync({
        address: MOCK_USD_ADDRESS,
        abi: MOCK_USD_ABI,
        functionName: 'mint',
        args: [address, amount],
      });
      console.log('Faucet mint tx sent:', tx);
      setFaucetSuccess(true);
      refetchBalance();
      setTimeout(() => setFaucetSuccess(false), 5000);
    } catch (err: any) {
      console.error('Faucet error:', err);
      alert(err.message || 'Faucet transaction failed. Ensure you have a small amount of Base Sepolia ETH for gas.');
    } finally {
      setFaucetLoading(false);
    }
  };

  // Filter creators based on search query
  const filteredCreators = creators.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen relative">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Creator Directory</h1>
            <p className="text-sm text-slate-400 mt-1.5">
              Browse creators and subscribe to their memberships gaslessly on Base Sepolia.
            </p>
          </div>

          {/* USDM Balance & Faucet Widget */}
          {isConnected && (
            <Card className="flex items-center gap-4 bg-slate-950/50 border-white/5 py-3 px-5 rounded-2xl w-full md:w-auto">
              <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-lg">
                <Coins className="h-5 w-5" />
              </div>
              <div className="flex-grow md:flex-grow-0">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Your Mock USD Balance</span>
                <span className="text-sm font-bold text-white font-mono">
                  {isDemo
                    ? Number(demoBalance).toFixed(2)
                    : (balance !== undefined ? Number(formatUnits(balance as bigint, 18)).toFixed(2) : '0.00')} USDM
                </span>
              </div>
              <Button
                variant={faucetSuccess ? 'secondary' : 'primary'}
                className="py-1.5 px-3 rounded-lg text-xs h-auto flex items-center gap-1.5 ml-auto"
                isLoading={faucetLoading}
                onClick={handleFaucetMint}
              >
                {faucetSuccess ? 'Minted!' : 'Get 500 USDM'}
              </Button>
            </Card>
          )}
        </div>

        {/* Faucet Info Alert */}
        {isConnected && (
          <div className="mb-8 p-3 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center gap-3 text-xs text-violet-300">
            <Info className="h-4 w-4 text-violet-400 flex-shrink-0" />
            <p>
              <strong>Demo Tip:</strong> To mint passes, you must pay gas using <strong>Mock USD (USDM)</strong>. If you have no USDM, click <strong>&quot;Get 500 USDM&quot;</strong> above (requires Base Sepolia ETH gas for faucet), or use the UGF faucet.
            </p>
          </div>
        )}

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
          <div className="relative flex-grow w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search creators..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500/80 focus:ring-1 focus:ring-violet-500/30 transition-all"
            />
          </div>
          <Button
            variant="outline"
            className="flex items-center gap-2 w-full sm:w-auto h-[46px]"
            onClick={() => setRefreshTrigger(prev => prev + 1)}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Directory
          </Button>
        </div>

        {/* Creators Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 text-violet-500 animate-spin" />
            <span className="text-sm text-slate-400">Loading creators list...</span>
          </div>
        ) : filteredCreators.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl bg-slate-950/20">
            <p className="text-slate-400 mb-2">No creators found matching your search.</p>
            <span className="text-xs text-slate-500">Be the first to register a pass on the Creator Portal!</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCreators.map((creator) => (
              <CreatorCard
                key={creator.pass_id}
                creator={creator}
                onSuccess={() => {
                  setRefreshTrigger((prev) => prev + 1);
                  refetchBalance();
                }}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
