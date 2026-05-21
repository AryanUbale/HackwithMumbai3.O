export interface Creator {
  id?: string;
  wallet_address: string;
  title: string;
  description: string;
  price: number; // In Mock USD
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

export interface GlobalStats {
  totalTransactions: number;
  totalUsers: number;
  totalGasSavedEth: number;
  totalVolumeUSD: number;
}
