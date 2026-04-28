import { ethers } from "ethers";

export type WalletConnection = {
  address: string;
};

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

export const connectBrowserWallet = async (): Promise<WalletConnection> => {
  const ethereum = (globalThis as { ethereum?: EthereumProvider }).ethereum;

  if (!ethereum) {
    throw new Error("No browser wallet found. Use a web wallet like MetaMask.");
  }

  const provider = new ethers.BrowserProvider(ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();

  return { address };
};
