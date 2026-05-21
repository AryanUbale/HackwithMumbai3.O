import * as React from 'react';
import { type Account, type Chain, type Client, type Transport } from 'viem';
import { BrowserProvider, JsonRpcSigner } from 'ethers';
import { useConnectorClient } from 'wagmi';

export function clientToSigner(client: Client<Transport, Chain, Account>) {
  const { account, chain, transport } = client;
  const provider = new BrowserProvider(transport, {
    chainId: chain.id,
    name: chain.name,
    ensAddress: chain.contracts?.ensRegistry?.address,
  });
  const signer = new JsonRpcSigner(provider, account.address);
  return signer;
}

/** Hook to convert a Wagmi Client to an ethers.js Signer */
export function useEthersSigner({ chainId }: { chainId?: number } = {}) {
  const { data: client } = useConnectorClient({ chainId });
  return React.useMemo(
    () => (client ? clientToSigner(client) : undefined),
    [client]
  );
}
