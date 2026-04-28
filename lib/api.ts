const getApiBaseUrl = (): string | null => {
  const baseUrl = process.env.EXPO_PUBLIC_RORK_API_BASE_URL;
  return baseUrl ? baseUrl.replace(/\/$/, "") : null;
};

export type PlayersResponse = {
  players: string[];
  count: number;
  winner: string;
  winnerProfile?: FakeUserProfile | null;
  playerProfiles?: Array<{
    walletAddress: string;
    profile: FakeUserProfile | null;
  }>;
  minEntryFeeEth: string;
};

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

type SignInResponse = {
  status: string;
  user: FakeUserProfile;
  mode: string;
};

type ProfilesResponse = {
  profiles: FakeUserProfile[];
  count: number;
  mode: string;
};

type ProfileResponse = {
  profile: FakeUserProfile | null;
  mode: string;
};

type EnterResponse = {
  status: string;
  hash: string;
};

type WinnerResponse = {
  status: string;
  hash: string;
  winner: string;
};

const MIN_ENTRY_FEE_ETH = "0.01";

let staticProfiles: FakeUserProfile[] = [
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

let staticPlayers: string[] = staticProfiles.map((p) => p.walletAddress);
let staticWinner = "";

const createFakeHash = (prefix: string): string => {
  const random = Math.random().toString(16).slice(2).padEnd(64, "0").slice(0, 64);
  return `0x${prefix}${random.slice(prefix.length)}`;
};

const profileByWallet = (walletAddress: string): FakeUserProfile | null => {
  const normalized = walletAddress.toLowerCase();
  return (
    staticProfiles.find((profile) => profile.walletAddress.toLowerCase() === normalized) ?? null
  );
};

const staticPlayersResponse = (): PlayersResponse => ({
  players: staticPlayers,
  count: staticPlayers.length,
  winner: staticWinner,
  winnerProfile: staticWinner ? profileByWallet(staticWinner) : null,
  playerProfiles: staticPlayers.map((walletAddress) => ({
    walletAddress,
    profile: profileByWallet(walletAddress),
  })),
  minEntryFeeEth: MIN_ENTRY_FEE_ETH,
});

const parseError = async (response: Response): Promise<Error> => {
  try {
    const data = (await response.json()) as { error?: string };
    return new Error(data.error ?? "Request failed.");
  } catch {
    return new Error("Request failed.");
  }
};

async function requestWithFallback(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error("NO_BASE_URL_CONFIGURED");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const apiPrefixedUrl = `${baseUrl}/api${normalizedPath}`;
  const rootUrl = `${baseUrl}${normalizedPath}`;

  let response = await fetch(apiPrefixedUrl, init);
  if (response.status !== 404) {
    return response;
  }

  response = await fetch(rootUrl, init);
  return response;
}

export async function fetchPlayers(): Promise<PlayersResponse> {
  try {
    const response = await requestWithFallback("/players");
    if (!response.ok) {
      throw await parseError(response);
    }

    return (await response.json()) as PlayersResponse;
  } catch {
    return staticPlayersResponse();
  }
}

export async function enterLottery(input: {
  playerAddress: string;
  amountEth: string;
}): Promise<EnterResponse> {
  try {
    const response = await requestWithFallback("/enter", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw await parseError(response);
    }

    return (await response.json()) as EnterResponse;
  } catch {
    const amount = Number(input.amountEth);
    if (!Number.isFinite(amount) || amount < Number(MIN_ENTRY_FEE_ETH)) {
      throw new Error(`Minimum entry fee is ${MIN_ENTRY_FEE_ETH} ETH.`);
    }

    if (!staticPlayers.includes(input.playerAddress)) {
      staticPlayers = [...staticPlayers, input.playerAddress];
    }

    return { status: "entered", hash: createFakeHash("f1") };
  }
}

export async function triggerWinnerSelection(): Promise<WinnerResponse> {
  try {
    const response = await requestWithFallback("/winner", {
      method: "DELETE",
    });

    if (!response.ok) {
      throw await parseError(response);
    }

    return (await response.json()) as WinnerResponse;
  } catch {
    if (staticPlayers.length === 0) {
      throw new Error("No players in lottery.");
    }

    const winner = staticPlayers[Math.floor(Math.random() * staticPlayers.length)];
    staticWinner = winner;
    staticPlayers = [];

    return {
      status: "winner-picked",
      hash: createFakeHash("ab"),
      winner,
    };
  }
}

export async function signInWithFakeProfile(identifier: string): Promise<SignInResponse> {
  try {
    const response = await requestWithFallback("/auth/signin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ identifier }),
    });

    if (!response.ok) {
      throw await parseError(response);
    }

    return (await response.json()) as SignInResponse;
  } catch {
    const normalized = identifier.toLowerCase();
    const user =
      staticProfiles.find(
        (profile) =>
          profile.username.toLowerCase() === normalized ||
          profile.email.toLowerCase() === normalized,
      ) ?? null;

    if (!user) {
      throw new Error("User not found in static profiles.");
    }

    return {
      status: "signed-in",
      user,
      mode: "STATIC_MODE",
    };
  }
}

export async function fetchFakeProfiles(): Promise<ProfilesResponse> {
  try {
    const response = await requestWithFallback("/profiles");
    if (!response.ok) {
      throw await parseError(response);
    }

    return (await response.json()) as ProfilesResponse;
  } catch {
    return {
      profiles: staticProfiles,
      count: staticProfiles.length,
      mode: "STATIC_MODE",
    };
  }
}

export async function fetchWinnerProfile(): Promise<ProfileResponse> {
  try {
    const response = await requestWithFallback("/winner/profile");
    if (!response.ok) {
      throw await parseError(response);
    }

    return (await response.json()) as ProfileResponse;
  } catch {
    return {
      profile: staticWinner ? profileByWallet(staticWinner) : null,
      mode: "STATIC_MODE",
    };
  }
}

export async function addFakeParticipant(): Promise<EnterResponse> {
  const players = await fetchPlayers();
  const existing = new Set(players.players.map((player) => player.toLowerCase()));

  const fakeProfiles = await fetchFakeProfiles();
  const available = fakeProfiles.profiles.find(
    (profile) => !existing.has(profile.walletAddress.toLowerCase()),
  );

  const walletAddress =
    available?.walletAddress ??
    `0x${Math.random().toString(16).slice(2).padEnd(40, "0").slice(0, 40)}`;

  return enterLottery({
    playerAddress: walletAddress,
    amountEth: MIN_ENTRY_FEE_ETH,
  });
}

export async function addFakeProfile(): Promise<FakeUserProfile> {
  const id = `u_${String(staticProfiles.length + 1).padStart(3, "0")}`;
  const token = Math.random().toString(36).slice(2, 8);
  const username = `user_${token}`;
  const displayName = `User ${token.toUpperCase()}`;
  const email = `${username}@example.com`;
  const walletSuffix = Math.random().toString(16).slice(2).padEnd(40, "0").slice(0, 40);
  const walletAddress = `0x${walletSuffix}`;

  const profile: FakeUserProfile = {
    id,
    username,
    email,
    displayName,
    walletAddress,
    avatarUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${token}`,
    bio: "New fake profile generated for UI testing.",
    role: "player",
    wins: 0,
    joinedAt: new Date().toISOString(),
  };

  staticProfiles = [profile, ...staticProfiles];
  return profile;
}
