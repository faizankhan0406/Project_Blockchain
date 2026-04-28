import { ethers } from "ethers";
import fs from "fs";
import path from "path";

const MIN_ENTRY_FEE_ETH = "0.01";

type TxResult = { hash: string };

export type FakeUserProfile = {
  id: string;
  username: string;
  email: string;
  displayName: string;
  walletAddress: string;
  avatarUrl: string;
  bio: string;
  role: "player" | "winner" | "manager";
  wins: number;
  joinedAt: string;
};

const FAKE_USERS: FakeUserProfile[] = [
  {
    id: "u_001",
    username: "faizankhan",
    email: "faizan.khan@example.com",
    displayName: "Faizan Khan",
    walletAddress: "0x1111111111111111111111111111111111111111",
    avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Faizan",
    bio: "Crypto lottery enthusiast and early beta tester.",
    role: "player",
    wins: 1,
    joinedAt: "2026-03-17T12:00:00.000Z",
  },
  {
    id: "u_002",
    username: "EthSami",
    email: "sami@example.com",
    displayName: "Sami Riaz",
    walletAddress: "0x2222222222222222222222222222222222222222",
    avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Sami",
    bio: "Testing smart contract integrations on Sepolia.",
    role: "player",
    wins: 0,
    joinedAt: "2026-02-11T12:00:00.000Z",
  },
  {
    id: "u_003",
    username: "ChainNora",
    email: "nora@example.com",
    displayName: "Nora Aziz",
    walletAddress: "0x3333333333333333333333333333333333333333",
    avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Nora",
    bio: "Frontend + blockchain UX explorer.",
    role: "winner",
    wins: 2,
    joinedAt: "2026-01-28T12:00:00.000Z",
  },
  {
    id: "u_004",
    username: "LotteryAdmin",
    email: "manager@example.com",
    displayName: "Lottery Manager",
    walletAddress: "0x4444444444444444444444444444444444444444",
    avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Manager",
    bio: "Manages lottery rounds and winner selection.",
    role: "manager",
    wins: 0,
    joinedAt: "2025-12-01T12:00:00.000Z",
  },
];

const DB_PATH = (() => {
  const backendScoped = path.join(process.cwd(), "backend", "database.json");
  const rootFallback = path.join(process.cwd(), "database.json");

  if (fs.existsSync(backendScoped)) {
    return backendScoped;
  }

  if (fs.existsSync(rootFallback)) {
    return rootFallback;
  }

  return backendScoped;
})();

function ensureDB() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify({ players: [], winner: "" }, null, 2));
  }
}
function readDB(): { players: string[]; winner: string } {
  ensureDB();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}
function writeDB(data: { players: string[]; winner: string }) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

class LotteryService {
  private readonly rpcUrl = process.env.RPC_URL ?? "";
  private readonly privateKey = process.env.MANAGER_PRIVATE_KEY ?? "";
  private readonly contractAddress = process.env.LOTTERY_CONTRACT_ADDRESS ?? "";

  private isBlockchainConfigured() {
    return !!(this.rpcUrl && this.privateKey && this.contractAddress);
  }

  private getContract() {
    const provider = new ethers.JsonRpcProvider(this.rpcUrl);
    const signer = new ethers.Wallet(this.privateKey, provider);

    const abi = [
      "function enterFor(address player) external payable",
      "function getPlayers() external view returns (address[] memory)",
      "function pickWinner() external returns (address)",
      "function lastWinner() external view returns (address)",
    ];

    return new ethers.Contract(this.contractAddress, abi, signer);
  }

  private getProfileByWalletAddress(walletAddress: string): FakeUserProfile | null {
    const normalizedWallet = walletAddress.toLowerCase();
    const profile = FAKE_USERS.find(
      (user) => user.walletAddress.toLowerCase() === normalizedWallet,
    );

    return profile ?? null;
  }

  getFakeProfiles(): FakeUserProfile[] {
    return FAKE_USERS;
  }

  getFakeProfileByUsername(username: string): FakeUserProfile | null {
    const normalizedUsername = username.toLowerCase();
    const profile = FAKE_USERS.find((user) => user.username.toLowerCase() === normalizedUsername);

    return profile ?? null;
  }

  fakeSignIn(identifier: string): FakeUserProfile | null {
    const normalizedIdentifier = identifier.toLowerCase();
    const profile = FAKE_USERS.find(
      (user) =>
        user.username.toLowerCase() === normalizedIdentifier ||
        user.email.toLowerCase() === normalizedIdentifier,
    );

    return profile ?? null;
  }

  getCurrentWinnerProfile(): FakeUserProfile | null {
    const db = readDB();
    if (!db.winner) {
      return null;
    }

    return this.getProfileByWalletAddress(db.winner);
  }

  // ---------- GET PLAYERS ----------
  async getPlayers() {
    if (this.isBlockchainConfigured()) {
      const contract = this.getContract();
      const players = (await contract.getPlayers()) as string[];
      const winner = (await contract.lastWinner()) as string;

      return { players, count: players.length, winner, minEntryFeeEth: MIN_ENTRY_FEE_ETH };
    }

    // Fake DB fallback
    const db = readDB();
    const playerProfiles = db.players.map((address) => ({
      walletAddress: address,
      profile: this.getProfileByWalletAddress(address),
    }));

    return {
      players: db.players,
      count: db.players.length,
      winner: db.winner,
      winnerProfile: this.getProfileByWalletAddress(db.winner),
      playerProfiles,
      minEntryFeeEth: MIN_ENTRY_FEE_ETH,
      mode: "FAKE_DB",
    };
  }

  // ---------- ENTER ----------
  async enter(playerAddress: string, amountEth: string): Promise<TxResult> {
    const amount = Number(amountEth);
    if (!Number.isFinite(amount) || amount < Number(MIN_ENTRY_FEE_ETH)) {
      throw new Error(`Minimum entry fee is ${MIN_ENTRY_FEE_ETH} ETH.`);
    }
    if (!ethers.isAddress(playerAddress)) {
      throw new Error("Invalid player wallet address.");
    }

    if (this.isBlockchainConfigured()) {
      const contract = this.getContract();
      const tx = await contract.enterFor(playerAddress, { value: ethers.parseEther(amountEth) });
      await tx.wait();
      return { hash: tx.hash as string };
    }

    // Fake DB fallback
    const db = readDB();
    db.players.push(playerAddress);
    writeDB(db);
    return { hash: "0xFAKE_ENTER_TX_HASH" };
  }

  // ---------- PICK WINNER ----------
  async pickWinner(): Promise<{ hash: string; winner: string }> {
    if (this.isBlockchainConfigured()) {
      const contract = this.getContract();
      const tx = await contract.pickWinner();
      await tx.wait();
      const winner = (await contract.lastWinner()) as string;
      return { hash: tx.hash as string, winner };
    }

    // Fake DB fallback
    const db = readDB();
    if (db.players.length === 0) throw new Error("No players in lottery.");

    const winner = db.players[Math.floor(Math.random() * db.players.length)];
    db.winner = winner;
    db.players = [];
    writeDB(db);

    return { hash: "0xFAKE_WINNER_TX_HASH", winner };
  }
}

export const lotteryService = new LotteryService();