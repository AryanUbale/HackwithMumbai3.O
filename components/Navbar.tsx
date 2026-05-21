'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Shield, LayoutDashboard, Compass, User, BarChart2 } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    setIsDemo(localStorage.getItem('demo_mode') === 'true');
  }, []);

  const navItems = [
    { name: 'Explore', href: '/explore', icon: Compass },
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Analytics', href: '/analytics', icon: BarChart2 },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#030014]/70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="p-2 rounded-xl bg-violet-600/10 border border-violet-500/20 group-hover:border-violet-500/40 transition-all duration-300">
                <Shield className="h-6 w-6 text-violet-500 group-hover:scale-110 transition-transform duration-300" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-violet-400 bg-clip-text text-transparent">
                MintPass
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'text-violet-400 bg-violet-500/10 border border-violet-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* Wallet Connect & Mobile Menu */}
          <div className="flex items-center gap-4">
            {isDemo ? (
              <div className="flex items-center gap-2 bg-violet-650/20 border border-violet-500/40 py-1.5 px-3.5 rounded-xl text-xs font-mono font-bold text-violet-300 shadow-[0_0_15px_rgba(124,58,237,0.15)]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>0xf39F...2266</span>
                <span className="text-[9px] uppercase bg-violet-500/20 px-1 py-0.5 rounded text-violet-400">Demo</span>
              </div>
            ) : (
              <ConnectButton 
                chainStatus="icon" 
                showBalance={false}
                accountStatus={{
                  smallScreen: 'avatar',
                  largeScreen: 'full',
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav Links */}
      <div className="md:hidden border-t border-white/5 bg-[#030014]/90 flex items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 p-2 text-xs font-medium transition-all duration-300 ${
                isActive ? 'text-violet-400' : 'text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
