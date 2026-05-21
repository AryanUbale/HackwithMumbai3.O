# MintPass ⚡
### A Beginner-Friendly Gasless Creator Membership Platform on Base Sepolia

MintPass is a next-generation Web3 creator platform designed to onboard non-crypto-native users without the friction of setting up gas wallets. By integrating the **Universal Gas Framework (UGF)** by Tychi Labs, fans can mint access passes and creators can deploy memberships **without needing native ETH** in their wallets. Instead, transaction gas is paid entirely using **Mock USD (USDM)**.

---

## Key Features
1. **Landing Page**: Animated, Linear-inspired dark UI with an interactive Gas Savings Estimator.
2. **Creator Dashboard**: Creators can custom-build creator passes, upload artwork templates, and utilize an **AI Bio Generator** preset.
3. **Explore Directory**: Users can search and filter registered creators, check subscription rates, and access a built-in Mock USD faucet.
4. **Gasless NFT Minting**: Core transaction routing. It handles gasless token approvals and gasless mint transactions sequentially through the UGF modal.
5. **User Profile**: Tracks owned passes, logs on-chain transaction history with explorer links, and displays a personal gas savings ledger.
6. **Platform Analytics**: Global tracking of total gasless transactions, unique users onboarded, overall gas fees saved (ETH/USD), and USDM volume.

---

## Technology Stack
- **Frontend**: Next.js 14 App Router, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons.
- **Web3**: Wagmi v2, Viem, RainbowKit, Ethers.js v6 (bridged signer for UGF compatibility).
- **Blockchain**: Solidity ^0.8.20, Hardhat, OpenZeppelin ERC721.
- **Gasless Infrastructure**: `@tychilabs/react-ugf`, `@tychilabs/ugf-testnet-js`.
- **Database/Backend**: Supabase client integration (with a zero-config LocalStorage fallback).

---

## Folder Structure
```
/
├── contracts/
│   ├── CreatorPass.sol          # Main ERC721 Creator Pass Contract
│   └── MockUSD.sol              # Faucet ERC20 token for Mock USD payments
├── scripts/
│   └── deploy.js                # Hardhat deployment script for Base Sepolia
├── app/
│   ├── layout.tsx               # Root Layout
│   ├── page.tsx                 # Landing Page & Gas Savings Estimator
│   ├── providers.tsx            # Wagmi, RainbowKit, and UGF Provider
│   ├── explore/
│   │   └── page.tsx             # Creators Directory & USDM Faucet
│   ├── dashboard/
│   │   └── page.tsx             # Creator Pass Registration & AI Bio Generator
│   ├── profile/
│   │   └── page.tsx             # User Dashboard (Owned NFTs & Gas Logs)
│   └── analytics/
│     └── page.tsx               # Global platform statistics
├── components/
│   ├── Navbar.tsx               # Navigation bar & RainbowKit connect
│   ├── Footer.tsx               # Footer component
│   ├── CreatorCard.tsx          # Card with step-by-step UGF transaction overlay
│   └── ui/                      # Styled UI primitives (Button, Card, Input)
├── hooks/
│   ├── useUgfMint.ts            # Hook orchestrating gasless approvals & mints
│   └── useEthersSigner.ts       # Adaptor translating Wagmi client to ethers Signer
├── lib/
│   ├── supabase.ts              # Supabase Client and LocalStorage mock DB
│   └── contract.ts              # Contract ABIs and target Addresses
├── styles/
│   └── globals.css              # Styling variable setup & glassmorphic classes
├── types/
│   └── index.ts                 # TypeScript interfaces
├── hardhat.config.js            # Hardhat configuration
├── package.json
└── database.sql                 # Supabase setup script
```

---

## Setup Instructions

### 1. Prerequisites
Ensure you have the following installed:
- Node.js (v18+)
- Metamask or a WalletConnect compatible wallet configured for **Base Sepolia**.

### 2. Installation
Clone the project and install all dependencies:
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory (or copy from `.env.example`):
```bash
cp .env.example .env.local
```
Fill out the variables:
- `PRIVATE_KEY`: Private key of the deployer account (for Hardhat).
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: If using Supabase. If left blank, the app will automatically run on **LocalStorage fallback mode** (fully functional mock DB).

---

## Smart Contract Deploy Guide

### 1. Compile Contracts
Compile the Solidity smart contracts:
```bash
npm run compile
```

### 2. Deploy to Base Sepolia
Deploy to the network:
```bash
npm run deploy:sepolia
```
*(If the `NEXT_PUBLIC_MOCK_USD_ADDRESS` is not set in `.env.local`, the script will deploy a fresh `MockUSD` contract first, then link it to `CreatorPass`)*

### 3. Save Addresses
Once deployed, the script will output two variables. Paste these into your `.env.local` file:
```bash
NEXT_PUBLIC_MOCK_USD_ADDRESS=0x...
NEXT_PUBLIC_CREATOR_PASS_ADDRESS=0x...
```

---

## Supabase Database Setup
1. Create a free project on [Supabase](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Paste the contents of [database.sql](file:///c:/Users/Aryan/OneDrive/Desktop/HackwithMumbai3.O/database.sql) into the query editor and click **Run**.
4. Retrieve your project URL and Anon API key from Project Settings > API and paste them in `.env.local`.

---

## Vercel Deployment Steps
1. Push your code to a GitHub repository.
2. Sign in to [Vercel](https://vercel.com) and click **Add New > Project**.
3. Import your repository.
4. Expand **Environment Variables** and enter:
   - `NEXT_PUBLIC_MOCK_USD_ADDRESS`
   - `NEXT_PUBLIC_CREATOR_PASS_ADDRESS`
   - `NEXT_PUBLIC_SUPABASE_URL` (optional)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (optional)
5. Click **Deploy**. Vercel will build and serve your Next.js app.

---

## Demo Walkthrough

Follow these steps for a complete investor demo presentation:

1. **Visit the Landing Page**:
   - Scroll down to show the **Stripe/Linear styling** and layout.
   - Slide the **Gas Savings Estimator** from 1 to 50 passes to show how much gas fees (in ETH and USD) a subscriber saves by executing through MintPass instead of paying native gas.

2. **Connect Wallet**:
   - Connect your wallet using the **Connect Wallet** button in the navbar. Ensure your wallet is on **Base Sepolia**.

3. **Get Mock USD (USDM)**:
   - Go to the **Explore** page.
   - Click the **&quot;Get 500 USDM&quot;** button. This sends a direct transaction to the `MockUSD` contract to mint 500 test stablecoins. *(Requires a tiny amount of Base Sepolia ETH for gas)*.

4. **Register a Creator Pass**:
   - Go to the **Dashboard** page.
   - Select a niche like **Web3 Solidity Educator** and click **&quot;Generate AI Description&quot;**.
   - Input a title, price (e.g., `10`), choose a card template, and click **&quot;Deploy Pass Gaslessly via UGF&quot;**.
   - The UGF modal opens! Confirm the transaction. You will see that no native ETH is required to register.
   - Once confirmed, your new pass appears in the "Your Active Passes" list.

5. **Mint a Pass Gaslessly (Zero ETH)**:
   - Switch accounts in your wallet to an account that has **zero ETH** but holds **USDM** (you can transfer USDM from the first account).
   - Go to the **Explore** page. Find your created pass.
   - Click **&quot;Mint Access Pass&quot;**.
   - The UGF transaction overlay triggers. It checks balance, executes a **gasless token approval** (via UGF, no ETH), then executes the **gasless mint** (via UGF, no ETH).
   - Once the success checkmark displays, visit the **Profile** page to inspect the minted pass, view the Base Sepolia block explorer log, and see your personal gas savings tracker update!
   - Review the **Analytics** page to verify the global aggregates update in real-time.
