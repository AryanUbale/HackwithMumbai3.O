import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Initialize real Supabase if credentials are provided
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ==========================================
// Types
// ==========================================
export interface Creator {
  id?: string;
  wallet_address: string;
  title: string;
  description: string;
  price: number; // in Mock USD
  image_url: string;
  pass_id: number;
  created_at?: string;
}

export interface Transaction {
  id?: string;
  user_address: string;
  creator_address: string;
  pass_id: number;
  tx_hash: string;
  gas_saved_eth: number;
  timestamp?: string;
}

// ==========================================
// LocalStorage Mock DB Fallback
// ==========================================
const MOCK_CREATORS_KEY = 'mintpass_mock_creators';
const MOCK_TXS_KEY = 'mintpass_mock_txs';

const getMockCreators = (): Creator[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(MOCK_CREATORS_KEY);
  if (!stored) {
    // Seed some initial demo creators so the app is populated immediately
    const defaultCreators: Creator[] = [
      {
        id: '1',
        wallet_address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', // vitalik.eth
        title: 'Vitalik Buterin',
        description: 'Co-founder of Ethereum. Sharing regular research posts, tech roadmaps, and insights about the future of scaling, rollups, and decentralized society.',
        price: 0,
        image_url: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?auto=format&fit=crop&q=80&w=800',
        pass_id: 1,
        created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
      },
      {
        id: '2',
        wallet_address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
        title: 'Optimism Collective',
        description: 'Official access pass to Optimistic vibes, core development updates, governance votes, and retro funding retrospectives.',
        price: 5,
        image_url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=800',
        pass_id: 2,
        created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
      },
      {
        id: '3',
        wallet_address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        title: 'Jesse Pollak',
        description: 'Base lead. Documenting the journey of building Base, onboarding 1 billion users, and sharing exclusive insights into Base ecosystem projects.',
        price: 10,
        image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800',
        pass_id: 3,
        created_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
      }
    ];
    localStorage.setItem(MOCK_CREATORS_KEY, JSON.stringify(defaultCreators));
    return defaultCreators;
  }
  return JSON.parse(stored);
};

const getMockTransactions = (): Transaction[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(MOCK_TXS_KEY);
  if (!stored) {
    const defaultTxs: Transaction[] = [
      {
        id: 'tx-1',
        user_address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        creator_address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
        pass_id: 1,
        tx_hash: '0x1a82dcf5f66c0d8327bc4f1079d20cd9230504d60e7fe7c234a9ee1e7b420f12',
        gas_saved_eth: 0.0012,
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
      {
        id: 'tx-2',
        user_address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        creator_address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
        pass_id: 2,
        tx_hash: '0x5c721fa0c8c0e271cf57b9bb68d37aa7de47ef3a315f62df94d23bbfe0a6d06d',
        gas_saved_eth: 0.0015,
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      }
    ];
    localStorage.setItem(MOCK_TXS_KEY, JSON.stringify(defaultTxs));
    return defaultTxs;
  }
  return JSON.parse(stored);
};

// ==========================================
// DB Methods
// ==========================================

export async function fetchCreators(): Promise<Creator[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('creators')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) return data as Creator[];
    console.error('Supabase fetchCreators error, falling back to mock:', error);
  }
  return getMockCreators();
}

export async function insertCreator(creator: Creator): Promise<Creator> {
  if (supabase) {
    const { data, error } = await supabase
      .from('creators')
      .insert([creator])
      .select();
    
    if (!error && data && data[0]) return data[0] as Creator;
    console.error('Supabase insertCreator error, falling back to mock:', error);
  }

  // Local Storage Fallback
  const list = getMockCreators();
  const newCreator = {
    ...creator,
    id: Math.random().toString(36).substring(2, 9),
    created_at: new Date().toISOString(),
  };
  list.unshift(newCreator);
  localStorage.setItem(MOCK_CREATORS_KEY, JSON.stringify(list));
  return newCreator;
}

export async function fetchUserTransactions(userAddress: string): Promise<Transaction[]> {
  if (!userAddress) return [];
  const normalizedAddress = userAddress.toLowerCase();

  if (supabase) {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_address', normalizedAddress)
      .order('timestamp', { ascending: false });
    
    if (!error && data) return data as Transaction[];
    console.error('Supabase fetchUserTransactions error, falling back to mock:', error);
  }

  return getMockTransactions().filter(
    (tx) => tx.user_address.toLowerCase() === normalizedAddress
  );
}

export async function insertTransaction(tx: Transaction): Promise<Transaction> {
  const normalizedTx = {
    ...tx,
    user_address: tx.user_address.toLowerCase(),
    creator_address: tx.creator_address.toLowerCase(),
  };

  if (supabase) {
    const { data, error } = await supabase
      .from('transactions')
      .insert([normalizedTx])
      .select();
    
    if (!error && data && data[0]) return data[0] as Transaction;
    console.error('Supabase insertTransaction error, falling back to mock:', error);
  }

  // Local Storage Fallback
  const list = getMockTransactions();
  const newTx = {
    ...normalizedTx,
    id: 'tx-' + Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
  };
  list.unshift(newTx);
  localStorage.setItem(MOCK_TXS_KEY, JSON.stringify(list));
  return newTx;
}

// Global Stats for Analytics Page
export interface GlobalStats {
  totalTransactions: number;
  totalUsers: number;
  totalGasSavedEth: number;
  totalVolumeUSD: number;
}

export async function fetchGlobalStats(): Promise<GlobalStats> {
  let creators: Creator[] = [];
  let transactions: Transaction[] = [];

  if (supabase) {
    const { data: creatorsData } = await supabase.from('creators').select('*');
    const { data: txsData } = await supabase.from('transactions').select('*');
    
    if (creatorsData) creators = creatorsData as Creator[];
    if (txsData) transactions = txsData as Transaction[];
  }

  if (creators.length === 0 || transactions.length === 0) {
    creators = getMockCreators();
    transactions = getMockTransactions();
  }

  // Calculate unique users
  const uniqueUsers = new Set<string>();
  transactions.forEach((tx) => {
    uniqueUsers.add(tx.user_address.toLowerCase());
  });

  // Calculate total volume (sum of creator price for each transaction)
  let totalVolumeUSD = 0;
  transactions.forEach((tx) => {
    const creator = creators.find((c) => c.pass_id === tx.pass_id);
    if (creator) {
      totalVolumeUSD += Number(creator.price);
    }
  });

  const totalGasSavedEth = transactions.reduce((acc, tx) => acc + Number(tx.gas_saved_eth || 0), 0);

  return {
    totalTransactions: transactions.length,
    totalUsers: uniqueUsers.size || 1, // at least 1 for display
    totalGasSavedEth,
    totalVolumeUSD,
  };
}
