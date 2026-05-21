import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/5 bg-[#030014] py-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-violet-500" />
          <span className="text-sm font-semibold bg-gradient-to-r from-white to-violet-400 bg-clip-text text-transparent">
            MintPass
          </span>
        </div>
        
        {/* Rights */}
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} MintPass. Built with ❤️ for the Hackathon on Base Sepolia. Powered by UGF.
        </p>

        {/* Links */}
        <div className="flex gap-4">
          <Link href="/explore" className="text-xs text-slate-400 hover:text-slate-200 transition-colors">
            Explore
          </Link>
          <a href="https://universalgasframework.com" target="_blank" rel="noreferrer" className="text-xs text-slate-400 hover:text-slate-200 transition-colors">
            UGF Docs
          </a>
          <a href="https://sepolia.basescan.org" target="_blank" rel="noreferrer" className="text-xs text-slate-400 hover:text-slate-200 transition-colors">
            BaseScan
          </a>
        </div>
      </div>
    </footer>
  );
}
