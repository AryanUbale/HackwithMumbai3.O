'use client';

import * as React from 'react';
import {
  RainbowKitProvider,
  getDefaultConfig,
  darkTheme,
} from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { UGFProvider } from '@tychilabs/react-ugf';
import '@rainbow-me/rainbowkit/styles.css';

// Initialize React Query
const queryClient = new QueryClient();

// Setup Wagmi configuration with RainbowKit getDefaultConfig
// Using standard public project ID for demo
const config = getDefaultConfig({
  appName: 'MintPass',
  projectId: '3fcc6bba311508b53f21133ab143947a',
  chains: [baseSepolia],
  ssr: true,
});

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={darkTheme({
            accentColor: '#7c3aed',
            accentColorForeground: 'white',
            borderRadius: 'large',
            overlayBlur: 'small',
          })}
        >
          {/* UGF Provider configured to use UGF testnet on Base Sepolia */}
          <UGFProvider mode="testnet">
            {mounted ? children : <div className="min-h-screen bg-[#030014]" />}
          </UGFProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
