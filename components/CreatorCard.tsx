'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useAccount } from 'wagmi';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle, Loader2, Key, AlertTriangle } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { useUgfMint } from '@/hooks/useUgfMint';
import { Creator } from '@/types';

interface CreatorCardProps {
  creator: Creator;
  onSuccess?: () => void;
}

export default function CreatorCard({ creator, onSuccess }: CreatorCardProps) {
  const { isConnected: realIsConnected } = useAccount();
  const [isDemo, setIsDemo] = useState(false);
  const { mintPassGasless, loading, step, error: mintError } = useUgfMint();
  const [txSuccess, setTxSuccess] = useState(false);

  useEffect(() => {
    setIsDemo(localStorage.getItem('demo_mode') === 'true');
  }, []);

  const isConnected = isDemo ? true : realIsConnected;

  const handleMint = async () => {
    setTxSuccess(false);
    const success = await mintPassGasless(creator.pass_id, creator.wallet_address, creator.price);
    if (success) {
      setTxSuccess(true);
      if (onSuccess) onSuccess();
    }
  };

  // Helper to format short address
  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  // Define descriptive labels for UGF transaction steps
  const stepLabels = {
    idle: 'Preparing Transaction',
    checking: 'Checking Mock USD Balance & Allowance...',
    approving: 'Step 1: Gasless Mock USD Approval (No ETH)...',
    minting: 'Step 2: Gasless Minting Creator Pass (No ETH)...',
    syncing: 'Step 3: Storing metadata and transactions...',
    success: 'Pass successfully minted!',
    error: 'Transaction failed',
  };

  return (
    <Card hoverable glow className="flex flex-col h-full group p-0 bg-slate-950/40">
      {/* Cover Image */}
      <div className="relative w-full h-44 overflow-hidden bg-slate-900">
        <Image
          src={creator.image_url}
          alt={creator.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030014] to-transparent opacity-80" />
        
        {/* Price Tag */}
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5">
          <Zap className="h-3 w-3 text-cyan-400" />
          <span>{creator.price === 0 ? 'Free Mint' : `${creator.price} USDM`}</span>
        </div>
      </div>

      {/* Profile details */}
      <div className="p-6 flex flex-col flex-grow relative">
        {/* Creator Info Header */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-white group-hover:text-violet-400 transition-colors">
            {creator.title}
          </h3>
          <span className="text-xs text-slate-400 font-mono bg-white/5 border border-white/5 px-2 py-0.5 rounded">
            {formatAddress(creator.wallet_address)}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-400 mb-6 flex-grow line-clamp-3">
          {creator.description}
        </p>

        {/* Action Button */}
        <div className="mt-auto">
          {!isConnected ? (
            <div className="text-center text-xs text-slate-500 py-3 border border-dashed border-white/10 rounded-xl">
              Connect wallet to mint pass
            </div>
          ) : (
            <Button
              className="w-full flex items-center justify-center gap-2"
              isLoading={loading}
              onClick={handleMint}
            >
              <Zap className="h-4 w-4 text-cyan-400 fill-cyan-400 animate-pulse" />
              Mint Access Pass
            </Button>
          )}
        </div>
      </div>

      {/* Gasless Loading & Success Overlay */}
      <AnimatePresence>
        {(loading || txSuccess || step === 'error') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#030014]/95 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-6 text-center z-20"
          >
            {/* Success state */}
            {txSuccess ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="h-16 w-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-10 w-10" />
                </div>
                <h4 className="text-lg font-bold text-white">Minted Successfully!</h4>
                <p className="text-xs text-slate-400 max-w-[240px]">
                  Your pass was minted gaslessly via UGF. You paid 0 ETH for gas!
                </p>
                <Button 
                  variant="secondary" 
                  className="mt-2 text-xs py-2 px-4 h-auto"
                  onClick={() => setTxSuccess(false)}
                >
                  Dismiss
                </Button>
              </motion.div>
            ) : step === 'error' ? (
              // Error state
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="h-16 w-16 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full flex items-center justify-center">
                  <AlertTriangle className="h-10 w-10" />
                </div>
                <h4 className="text-lg font-bold text-white">Transaction Failed</h4>
                <p className="text-xs text-red-400/90 max-w-[240px] break-words">
                  {mintError || 'Something went wrong.'}
                </p>
                <Button 
                  variant="secondary" 
                  className="mt-2 text-xs py-2 px-4 h-auto"
                  onClick={() => setTxSuccess(false)}
                >
                  Try Again
                </Button>
              </motion.div>
            ) : (
              // Loading/Execution states
              <div className="flex flex-col items-center gap-6 max-w-[260px]">
                <Loader2 className="h-12 w-12 text-violet-500 animate-spin" />
                <div className="flex flex-col gap-2">
                  <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
                    UGF Gasless Routing
                  </h4>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">
                    {stepLabels[step]}
                  </p>
                </div>

                {/* Micro-stepper UX indicator */}
                <div className="w-full bg-white/5 border border-white/5 rounded-lg p-3 flex flex-col gap-2 text-left text-[11px] font-mono text-slate-500">
                  <div className={`flex items-center justify-between ${step === 'checking' ? 'text-violet-400 font-bold' : step !== 'idle' ? 'text-emerald-500' : ''}`}>
                    <span>1. Balance & Allowance</span>
                    {step !== 'idle' && step !== 'checking' ? <CheckCircle className="h-3 w-3" /> : step === 'checking' ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                  </div>
                  <div className={`flex items-center justify-between ${step === 'approving' ? 'text-violet-400 font-bold' : (step === 'minting' || step === 'syncing' || step === 'success') ? 'text-emerald-500' : ''}`}>
                    <span>2. Gasless Approve</span>
                    {(step === 'minting' || step === 'syncing' || step === 'success') ? <CheckCircle className="h-3 w-3" /> : step === 'approving' ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                  </div>
                  <div className={`flex items-center justify-between ${step === 'minting' ? 'text-violet-400 font-bold' : (step === 'syncing' || step === 'success') ? 'text-emerald-500' : ''}`}>
                    <span>3. Gasless Mint</span>
                    {(step === 'syncing' || step === 'success') ? <CheckCircle className="h-3 w-3" /> : step === 'minting' ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                  </div>
                  <div className={`flex items-center justify-between ${step === 'syncing' ? 'text-violet-400 font-bold' : step === 'success' ? 'text-emerald-500' : ''}`}>
                    <span>4. Dashboard Sync</span>
                    {step === 'success' ? <CheckCircle className="h-3 w-3" /> : step === 'syncing' ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
