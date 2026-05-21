'use client';

import { useState, useEffect } from 'react';
import { useAccount, usePublicClient } from 'wagmi';
import { useUGFModal } from '@tychilabs/react-ugf';
import { encodeFunctionData, parseUnits } from 'viem';
import { LayoutDashboard, Plus, Sparkles, Image as ImageIcon, Loader2, CheckCircle2, Zap } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useEthersSigner } from '@/hooks/useEthersSigner';
import { CREATOR_PASS_ADDRESS, CREATOR_PASS_ABI } from '@/lib/contract';
import { insertCreator, fetchCreators, Creator } from '@/lib/supabase';

// Default Cover Templates
const COVER_TEMPLATES = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&q=80&w=800',
];

const AI_NICHES = [
  { name: 'DeFi Researcher', prompt: 'A premium research vault sharing deep-dives on liquidity pools, yield strategies, and protocol analysis on Base Sepolia.' },
  { name: 'NFT Digital Artist', prompt: 'Providing exclusive access to digital collectibles, high-res renders, behind-the-scenes creation workflows, and mint opportunities.' },
  { name: 'Web3 Solidity Educator', prompt: 'Learn to code smart contracts with step-by-step guides, codebase audits, dev templates, and 1-on-1 mentorship.' },
  { name: 'Crypto Venture Investor', prompt: 'Access seed-stage deal flow analysis, market timing logs, tokenomics breakdowns, and community investment syncs.' }
];

export default function Dashboard() {
  const { address: realAddress, isConnected: realIsConnected } = useAccount();
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    setIsDemo(localStorage.getItem('demo_mode') === 'true');
  }, []);

  const address = isDemo ? '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266' : realAddress;
  const isConnected = isDemo ? true : realIsConnected;

  const publicClient = usePublicClient();
  const signer = useEthersSigner();
  const { openUGF } = useUGFModal();

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [imageUrl, setImageUrl] = useState(COVER_TEMPLATES[0]);
  const [selectedNiche, setSelectedNiche] = useState('');

  // Status states
  const [loading, setLoading] = useState(false);
  const [creationStep, setCreationStep] = useState<'idle' | 'encoding' | 'ugf' | 'syncing' | 'success'>('idle');
  const [myPasses, setMyPasses] = useState<Creator[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Load creator passes registered by user
  useEffect(() => {
    async function loadMyPasses() {
      if (!address) return;
      try {
        const all = await fetchCreators();
        const mine = all.filter((c) => c.wallet_address.toLowerCase() === address.toLowerCase());
        setMyPasses(mine);
      } catch (err) {
        console.error(err);
      }
    }
    loadMyPasses();
  }, [address, refreshTrigger]);

  // AI Description Generator
  const generateAIDescription = () => {
    if (!selectedNiche) return;
    const nicheObj = AI_NICHES.find(n => n.name === selectedNiche);
    if (!nicheObj) return;
    
    setLoading(true);
    // Simulate AI generation delay
    setTimeout(() => {
      const intro = `Welcome to my exclusive MintPass channel! As a ${nicheObj.name}, my pass gives you access to: \n\n`;
      const points = `• Weekly premium newsletter releases\n• Private discord channel access\n• ${nicheObj.prompt}`;
      setDescription(intro + points);
      setLoading(false);
    }, 1200);
  };

  // Submit Pass to Contract Gaslessly
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || (!isDemo && (!signer || !publicClient))) {
      alert('Wallet not connected or signer not ready.');
      return;
    }
    if (!title || !description || !imageUrl) {
      alert('Please fill out all fields.');
      return;
    }

    setLoading(true);
    setCreationStep('encoding');

    if (isDemo) {
      try {
        await new Promise((r) => setTimeout(r, 1000));
        setCreationStep('ugf');
        await new Promise((r) => setTimeout(r, 2000));
        setCreationStep('syncing');
        await new Promise((r) => setTimeout(r, 1200));

        // Get mock next pass ID
        const mockPassId = Math.floor(Math.random() * 10000) + 10;
        await insertCreator({
          wallet_address: address,
          title,
          description,
          price: Number(price),
          image_url: imageUrl,
          pass_id: mockPassId,
        });

        setCreationStep('success');
        setRefreshTrigger(prev => prev + 1);

        // Reset form
        setTitle('');
        setDescription('');
        setPrice('0');
        setTimeout(() => setCreationStep('idle'), 4000);
      } catch (err: any) {
        console.error('Creator pass creation error:', err);
        alert(err.message || 'Gasless deployment was cancelled or failed.');
        setCreationStep('idle');
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      if (!publicClient || !signer) {
        throw new Error('Public client or signer not available');
      }

      // 1. Get next pass ID from contract to register accurately
      const nextPassIdBig = (await publicClient.readContract({
        address: CREATOR_PASS_ADDRESS,
        abi: CREATOR_PASS_ABI,
        functionName: 'getNextPassId',
      })) as bigint;
      
      const passId = Number(nextPassIdBig);
      const priceWei = parseUnits(price, 18);

      // 2. Encode contract call
      const txData = encodeFunctionData({
        abi: CREATOR_PASS_ABI,
        functionName: 'createPass',
        args: [title, description, priceWei, imageUrl],
      });

      setCreationStep('ugf');

      // 3. Deploy via UGF gaslessly (Creator pays gas in Mock USD, or sponsored)
      console.log('Sending gasless createPass transaction via UGF...');
      await openUGF({
        signer: signer!,
        tx: {
          to: CREATOR_PASS_ADDRESS,
          data: txData,
          value: 0n,
        },
        destChainId: '84532', // Base Sepolia
      });

      setCreationStep('syncing');

      // 4. Record to database
      await insertCreator({
        wallet_address: address,
        title,
        description,
        price: Number(price),
        image_url: imageUrl,
        pass_id: passId,
      });

      setCreationStep('success');
      setRefreshTrigger(prev => prev + 1);

      // Reset form
      setTitle('');
      setDescription('');
      setPrice('0');
      
      setTimeout(() => setCreationStep('idle'), 4000);

    } catch (err: any) {
      console.error('Creator pass creation error:', err);
      alert(err.message || 'Gasless deployment was cancelled or failed.');
      setCreationStep('idle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen relative">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <div className="p-3 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-xl">
            <LayoutDashboard className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">Creator Dashboard</h1>
            <p className="text-sm text-slate-400 mt-1">
              Create and manage your creator access passes gaslessly on Base Sepolia.
            </p>
          </div>
        </div>

        {!isConnected ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl bg-slate-950/20 max-w-lg mx-auto">
            <h3 className="text-lg font-bold text-white mb-2">Connect Your Wallet</h3>
            <p className="text-sm text-slate-400 mb-6">
              You must connect your Web3 wallet to access the Creator Portal.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Form Column */}
            <div className="lg:col-span-2">
              <Card className="border-white/5 bg-slate-950/20 flex flex-col gap-6 relative">
                {creationStep !== 'idle' && (
                  <div className="absolute inset-0 bg-[#030014]/95 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-center z-10">
                    {creationStep === 'success' ? (
                      <div className="flex flex-col items-center gap-4 text-emerald-400">
                        <CheckCircle2 className="h-16 w-16 animate-bounce" />
                        <h3 className="text-xl font-bold text-white">Pass Created Successfully!</h3>
                        <p className="text-xs text-slate-400 max-w-xs">
                          Your membership pass has been successfully configured and registered gaslessly on Base Sepolia.
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-6">
                        <Loader2 className="h-12 w-12 text-violet-500 animate-spin" />
                        <div>
                          <h4 className="text-sm font-semibold text-white uppercase tracking-widest">
                            {creationStep === 'encoding' && 'Encoding Transaction Metadata...'}
                            {creationStep === 'ugf' && 'Awaiting UGF Gasless Payment Modal...'}
                            {creationStep === 'syncing' && 'Syncing Creator Profiles...'}
                          </h4>
                          <p className="text-xs text-slate-400 mt-2 max-w-xs">
                            {creationStep === 'ugf' && 'Please authorize the gasless payment in Mock USD when the modal opens.'}
                            {creationStep === 'syncing' && 'Mirroring on-chain registry states into the database indexer.'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/5 pb-4">
                  <Plus className="h-5 w-5 text-violet-500" />
                  Launch Creator Pass
                </h3>

                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                  {/* Title & Price */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Creator Pass Name"
                      placeholder="e.g. Jesse Pollak Access Pass"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                    <Input
                      label="Price in Mock USD (USDM)"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0 for free mint"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>

                  {/* AI Niche Generator helper */}
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-3">
                    <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                      AI Bio Niche Preset
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {AI_NICHES.map((niche) => (
                        <button
                          key={niche.name}
                          type="button"
                          onClick={() => setSelectedNiche(niche.name)}
                          className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                            selectedNiche === niche.name
                              ? 'bg-violet-600/20 border-violet-500 text-violet-300'
                              : 'bg-white/5 border-white/10 text-slate-400 hover:border-slate-500'
                          }`}
                        >
                          {niche.name}
                        </button>
                      ))}
                    </div>
                    {selectedNiche && (
                      <Button
                        type="button"
                        variant="secondary"
                        className="py-1.5 px-3 rounded-lg text-xs h-auto w-fit flex items-center gap-1.5"
                        onClick={generateAIDescription}
                      >
                        <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                        Generate AI Description
                      </Button>
                    )}
                  </div>

                  {/* Description */}
                  <Textarea
                    label="Pass Description & Benefits"
                    placeholder="Describe what subscribers get (e.g. exclusive content, roles, early updates)..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />

                  {/* Cover image picker */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <ImageIcon className="h-3.5 w-3.5" />
                      Choose Cover Artwork
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {COVER_TEMPLATES.map((img) => (
                        <button
                          key={img}
                          type="button"
                          onClick={() => setImageUrl(img)}
                          className={`relative h-20 rounded-xl overflow-hidden border-2 transition-all ${
                            imageUrl === img ? 'border-violet-500 scale-[1.03]' : 'border-transparent opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={img} alt="template" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" className="w-full py-4 text-base" isLoading={loading}>
                    <Zap className="h-4 w-4 mr-2 text-cyan-400 fill-cyan-400" />
                    Deploy Pass Gaslessly via UGF
                  </Button>
                </form>
              </Card>
            </div>

            {/* My Active Passes Column */}
            <div className="lg:col-span-1 flex flex-col gap-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2 px-1">
                Your Active Passes
              </h3>
              
              {myPasses.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-white/10 rounded-2xl bg-slate-950/20 text-xs text-slate-500">
                  No passes registered yet. Use the portal to deploy your first membership pass.
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {myPasses.map((pass) => (
                    <Card key={pass.pass_id} className="p-4 bg-slate-950/50 border-white/5 flex gap-4 items-center">
                      <img src={pass.image_url} alt={pass.title} className="w-16 h-16 rounded-xl object-cover" />
                      <div className="min-w-0 flex-grow">
                        <h4 className="text-sm font-bold text-white truncate">{pass.title}</h4>
                        <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                          Pass ID: #{pass.pass_id}
                        </span>
                        <span className="text-xs text-cyan-400 font-semibold block mt-1">
                          {pass.price === 0 ? 'Free' : `${pass.price} USDM`}
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
