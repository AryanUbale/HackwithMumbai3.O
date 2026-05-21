import type { Metadata } from 'next';
import { Providers } from './providers';
import DemoToggle from '@/components/DemoToggle';
import './globals.css';

export const metadata: Metadata = {
  title: 'MintPass | Gasless Creator Membership Platform',
  description: 'Mint creator access NFTs without native ETH. Gas fees handled invisibly using Mock USD powered by UGF on Base Sepolia.',
  keywords: ['Web3', 'Creator Economy', 'Gasless', 'UGF', 'Base Sepolia', 'NFTs', 'Membership'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen bg-[#030014] text-slate-100 flex flex-col justify-between">
        <Providers>
          {children}
          <DemoToggle />
        </Providers>
      </body>
    </html>
  );
}
