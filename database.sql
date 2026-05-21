-- Create the Creators Table
CREATE TABLE IF NOT EXISTS public.creators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_address TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price NUMERIC DEFAULT 0,
    image_url TEXT NOT NULL,
    pass_id BIGINT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create the Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_address TEXT NOT NULL,
    creator_address TEXT NOT NULL,
    pass_id BIGINT NOT NULL,
    tx_hash TEXT NOT NULL,
    gas_saved_eth NUMERIC DEFAULT 0.0015, -- average gas saved estimate
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Indexes for faster querying
CREATE INDEX IF NOT EXISTS idx_creators_wallet ON public.creators(wallet_address);
CREATE INDEX IF NOT EXISTS idx_creators_pass_id ON public.creators(pass_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON public.transactions(user_address);
CREATE INDEX IF NOT EXISTS idx_transactions_creator ON public.transactions(creator_address);

-- Set up Row-Level Security (RLS)
ALTER TABLE public.creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Allow read access to anyone (public)
CREATE POLICY "Allow public select for creators" ON public.creators
    FOR SELECT USING (true);

CREATE POLICY "Allow public select for transactions" ON public.transactions
    FOR SELECT USING (true);

-- Allow inserts from anyone (for the demo, we allow client-side inserts.
-- In a strict production system, we would verify signatures, but for a hackathon,
-- allowing open inserts with wallet verification is standard)
CREATE POLICY "Allow public insert for creators" ON public.creators
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public insert for transactions" ON public.transactions
    FOR INSERT WITH CHECK (true);
