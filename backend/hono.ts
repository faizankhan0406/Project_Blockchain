import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";

import { lotteryService } from "./services/lottery-service";

const app = new Hono();

// Enable CORS
app.use("*", cors());

// Health check
app.get("/", (c) => {
return c.json({ status: "ok", service: "Blockchain Lottery API" });
});

// Get players
app.get("/players", async (c) => {
try {
const result = await lotteryService.getPlayers();
return c.json(result, 200);
} catch (error) {
const message = error instanceof Error ? error.message : "Unknown error";
console.error("[api] GET /players failed:", message);
return c.json({ error: message }, 500);
}
});

// Enter lottery
app.post("/enter", async (c) => {
try {
const body = await c.req.json() as { playerAddress: string; amountEth: string };
const result = await lotteryService.enter(body.playerAddress, body.amountEth);
return c.json({ status: "entered", hash: result.hash }, 200);
} catch (error) {
const message = error instanceof Error ? error.message : "Unknown error";
console.error("[api] POST /enter failed:", message);
return c.json({ error: message }, 400);
}
});

// Pick winner
app.delete("/winner", async (c) => {
try {
const result = await lotteryService.pickWinner();
return c.json({ status: "winner-picked", hash: result.hash, winner: result.winner }, 200);
} catch (error) {
const message = error instanceof Error ? error.message : "Unknown error";
console.error("[api] DELETE /winner failed:", message);
return c.json({ error: message }, 400);
}
});

// Fake auth sign in
app.post("/auth/signin", async (c) => {
try {
const body = await c.req.json() as { identifier?: string };
const identifier = body.identifier?.trim();

if (!identifier) {
return c.json({ error: "identifier is required." }, 400);
}

const user = lotteryService.fakeSignIn(identifier);
if (!user) {
return c.json({ error: "User not found in fake backend." }, 404);
}

return c.json({ status: "signed-in", user, mode: "FAKE_AUTH" }, 200);
} catch (error) {
const message = error instanceof Error ? error.message : "Unknown error";
console.error("[api] POST /auth/signin failed:", message);
return c.json({ error: message }, 400);
}
});

// Fake profiles list
app.get("/profiles", (c) => {
const profiles = lotteryService.getFakeProfiles();
return c.json({ profiles, count: profiles.length, mode: "FAKE_AUTH" }, 200);
});

// Fake profile by username 
app.get("/profiles/:username", (c) => {
const username = c.req.param("username");
const profile = lotteryService.getFakeProfileByUsername(username);

if (!profile) {
return c.json({ error: "Profile not found." }, 404);
}

return c.json({ profile, mode: "FAKE_AUTH" }, 200);
});


app.get("/winner/profile", (c) => {
const profile = lotteryService.getCurrentWinnerProfile();
return c.json({ profile, mode: "FAKE_AUTH" }, 200);
});

const port = 3000;

console.log(`🚀 Lottery API running at http://localhost:${port}`);

serve({
fetch: app.fetch,
port,
});
