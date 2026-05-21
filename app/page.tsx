'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, Shield, Key, Compass, LayoutDashboard, ChevronRight, BarChart2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Home() {
  // Gas Savings Estimator State
  const [mints, setMints] = useState(5);
  const avgGasFeeEth = 0.0015; // Average gas fee on Base Sepolia (simulated)
  const ethPriceUSD = 3200; // Mock ETH price

  const gasSavedEth = mints * avgGasFeeEth;
  const gasSavedUSD = gasSavedEth * ethPriceUSD;

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      <Navbar />

      {/* Background Orbs */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-80 left-1/3 w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[90px] pointer-events-none -z-10 animate-pulse-slow" />

      {/* Hero Section */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center max-w-3xl"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-semibold text-violet-400 mb-6 uppercase tracking-wider">
            <Zap className="h-3.5 w-3.5 fill-violet-400/20 text-violet-400" />
            Base Sepolia Gasless Platform
          </div>

          {/* Heading */}
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-[1.1] bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Mint Creator Passes <br />
            <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent text-glow-purple">
              Without Native ETH
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-lg text-slate-400 mb-10 max-w-xl leading-relaxed">
            The first Web3 creator membership gateway powered by UGF. Pay gas fees and memberships seamlessly using Mock USD stablecoins. No ETH setup required.
          </p>

          {/* Call to Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-16">
            <Link href="/explore">
              <Button className="w-full sm:w-auto flex items-center justify-center gap-2 group text-base px-8 py-4">
                Explore Creators
                <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary" className="w-full sm:w-auto text-base px-8 py-4">
                Creator Portal
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Features Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mb-24">
          <Card hoverable className="text-left flex flex-col gap-3 p-8 border-white/5 bg-slate-950/20">
            <div className="p-3 bg-violet-500/10 border border-violet-500/20 rounded-xl w-fit text-violet-400">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">No ETH Gas Barriers</h3>
            <p className="text-sm text-slate-400">
              Users sign and UGF executes on-chain transactions gaslessly on Base Sepolia. Gas is covered invisibly using Mock USD.
            </p>
          </Card>

          <Card hoverable className="text-left flex flex-col gap-3 p-8 border-white/5 bg-slate-950/20">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl w-fit text-cyan-400">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Signer-Native Security</h3>
            <p className="text-sm text-slate-400">
              Works directly with MetaMask or your standard Web3 wallet. No complex ERC-4337 smart account setup needed.
            </p>
          </Card>

          <Card hoverable className="text-left flex flex-col gap-3 p-8 border-white/5 bg-slate-950/20">
            <div className="p-3 bg-pink-500/10 border border-pink-500/20 rounded-xl w-fit text-pink-400">
              <Key className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Dynamic On-Chain NFTs</h3>
            <p className="text-sm text-slate-400">
              All Creator Passes generate their JSON metadata directly on-chain using Base64, guaranteeing instant rendering and persistence.
            </p>
          </Card>
        </div>

        {/* Interactive Gas Savings Estimator */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-4xl"
        >
          <Card className="border-white/10 bg-slate-950/40 p-8 md:p-12 border-gradient text-left relative overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div>
                <span className="text-xs font-bold text-violet-400 uppercase tracking-widest block mb-2">Interactive Calculator</span>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                  Estimate Your Gas Savings
                </h3>
                <p className="text-sm text-slate-400 mb-8 leading-relaxed">
                  By routing transactions through MintPass and the UGF protocol, you eliminate the need to bridge ETH to Base Sepolia just for gas. See how much you save.
                </p>

                {/* Slider */}
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-300 font-medium">Estimated passes minted per month</span>
                    <span className="text-violet-400 font-bold bg-violet-500/10 px-2.5 py-1 rounded-md border border-violet-500/20">{mints} Passes</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={mints}
                    onChange={(e) => setMints(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600 focus:outline-none"
                  />
                  <div className="flex justify-between text-xs text-slate-500 font-mono">
                    <span>1 pass</span>
                    <span>50 passes</span>
                  </div>
                </div>
              </div>

              {/* Stats Result display */}
              <div className="bg-[#05021a] border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col gap-6">
                <div>
                  <span className="text-xs font-medium text-slate-400 block mb-1">Total ETH Gas Saved</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
                      {gasSavedEth.toFixed(4)} ETH
                    </span>
                  </div>
                </div>
                <div className="border-t border-white/5 pt-4">
                  <span className="text-xs font-medium text-slate-400 block mb-1">Fiat Gas Savings (Equivalent)</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                      ${gasSavedUSD.toFixed(2)} USD
                    </span>
                    <span className="text-xs text-slate-500">(@ $3,200 / ETH)</span>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-xl p-3 text-center text-xs text-slate-400">
                  ⚡ Powered by Tychi Labs UGF
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
