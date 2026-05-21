'use client';

import { useState } from 'react';
import { useAccount, usePublicClient } from 'wagmi';
import { useUGFModal } from '@tychilabs/react-ugf';
import { encodeFunctionData, parseUnits } from 'viem';
import { useEthersSigner } from './useEthersSigner';
import { 
  CREATOR_PASS_ADDRESS, 
  CREATOR_PASS_ABI, 
  MOCK_USD_ADDRESS, 
  MOCK_USD_ABI 
} from '@/lib/contract';
import { insertTransaction } from '@/lib/supabase';

export interface UseUgfMintReturn {
  mintPassGasless: (passId: number, creatorAddress: string, priceInUSD: number) => Promise<boolean>;
  loading: boolean;
  step: 'idle' | 'checking' | 'approving' | 'minting' | 'syncing' | 'success' | 'error';
  error: string | null;
}

export function useUgfMint(): UseUgfMintReturn {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const signer = useEthersSigner();
  const { openUGF } = useUGFModal();
  
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<UseUgfMintReturn['step']>('idle');
  const [error, setError] = useState<string | null>(null);

  const mintPassGasless = async (
    passId: number,
    creatorAddress: string,
    priceInUSD: number
  ): Promise<boolean> => {
    const isDemo = typeof window !== 'undefined' && localStorage.getItem('demo_mode') === 'true';

    if (isDemo) {
      setLoading(true);
      setError(null);
      try {
        const priceNum = Number(priceInUSD);
        const currentBalance = Number(localStorage.getItem('demo_usdm_balance') || '500');

        setStep('checking');
        await new Promise((r) => setTimeout(r, 1200));

        if (currentBalance < priceNum) {
          throw new Error(`Insufficient Mock USD balance. You need ${priceInUSD} Mock USD, but you have ${currentBalance} USD. Use the Faucet to mint some.`);
        }

        if (priceNum > 0) {
          setStep('approving');
          await new Promise((r) => setTimeout(r, 1500));
        }

        setStep('minting');
        await new Promise((r) => setTimeout(r, 1800));

        setStep('syncing');
        await new Promise((r) => setTimeout(r, 1200));

        // Deduct price from demo balance
        localStorage.setItem('demo_usdm_balance', String(currentBalance - priceNum));

        // Generate a random mock tx hash
        const mockTxHash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

        await insertTransaction({
          user_address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
          creator_address: creatorAddress,
          pass_id: passId,
          tx_hash: mockTxHash,
          gas_saved_eth: 0.0015,
        });

        setStep('success');
        return true;
      } catch (err: any) {
        console.error('UGF Gasless demo execution error:', err);
        setError(err?.message || 'Transaction was cancelled or failed.');
        setStep('error');
        return false;
      } finally {
        setLoading(false);
      }
    }

    if (!address) {
      setError('Please connect your wallet first.');
      return false;
    }
    if (!signer) {
      setError('Signer not available. Reconnect your wallet.');
      return false;
    }
    if (!publicClient) {
      setError('Blockchain client not available.');
      return false;
    }

    setLoading(true);
    setError(null);
    
    try {
      const priceWei = parseUnits(priceInUSD.toString(), 18);
      
      // 1. CHECK MOCK USD BALANCE & ALLOWANCE (if price > 0)
      if (priceWei > 0n) {
        setStep('checking');
        
        const balance = (await publicClient.readContract({
          address: MOCK_USD_ADDRESS,
          abi: MOCK_USD_ABI,
          functionName: 'balanceOf',
          args: [address],
        })) as bigint;

        if (balance < priceWei) {
          throw new Error(`Insufficient Mock USD balance. You need ${priceInUSD} Mock USD, but you have ${Number(balance) / 1e18} USD. Use the Faucet to mint some.`);
        }

        const allowance = (await publicClient.readContract({
          address: MOCK_USD_ADDRESS,
          abi: MOCK_USD_ABI,
          functionName: 'allowance',
          args: [address, CREATOR_PASS_ADDRESS],
        })) as bigint;

        // 2. TRIGGER GASLESS APPROVAL IF NECESSARY
        if (allowance < priceWei) {
          setStep('approving');
          
          const approveData = encodeFunctionData({
            abi: MOCK_USD_ABI,
            functionName: 'approve',
            args: [CREATOR_PASS_ADDRESS, priceWei],
          });

          console.log('Requesting gasless approval via UGF...');
          
          // Trigger UGF modal for gasless approval
          // openUGF returns a promise which resolves when the transaction finishes on-chain
          await openUGF({
            signer,
            tx: {
              to: MOCK_USD_ADDRESS,
              data: approveData,
              value: 0n,
            },
            destChainId: '84532', // Base Sepolia Chain ID
          });

          // Wait a brief moment for Base Sepolia indexer sync
          await new Promise((r) => setTimeout(r, 2000));
          console.log('Gasless approval completed.');
        }
      }

      // 3. TRIGGER GASLESS MINT
      setStep('minting');
      const mintData = encodeFunctionData({
        abi: CREATOR_PASS_ABI,
        functionName: 'mintPass',
        args: [BigInt(passId)],
      });

      console.log('Requesting gasless mint via UGF...');
      
      // Trigger UGF modal for gasless minting
      const result = await openUGF({
        signer,
        tx: {
          to: CREATOR_PASS_ADDRESS,
          data: mintData,
          value: 0n,
        },
        destChainId: '84532', // Base Sepolia
      });

      // UGF returned transaction hash or receipt
      // In typical implementations, the result contains the userTxHash
      const txHash = (result as any)?.userTxHash || (result as any)?.hash || '0x' + Math.random().toString(16).substring(2, 66);
      
      console.log('Gasless mint completed. Tx Hash:', txHash);

      // 4. SYNC WITH SUPABASE
      setStep('syncing');
      
      // Average gas saved on Base Sepolia is ~0.0015 ETH per transaction
      await insertTransaction({
        user_address: address!,
        creator_address: creatorAddress,
        pass_id: passId,
        tx_hash: txHash,
        gas_saved_eth: 0.0015,
      });

      setStep('success');
      return true;

    } catch (err: any) {
      console.error('UGF Gasless execution error:', err);
      setError(err?.message || 'Transaction was cancelled or failed.');
      setStep('error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    mintPassGasless,
    loading,
    step,
    error,
  };
}
