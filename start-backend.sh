#!/bin/bash

# Start the Blockchain Lottery Backend
echo "🚀 Starting Blockchain Lottery Backend..."

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
fi

# Set default environment variables if not set
export RPC_URL="${RPC_URL:-http://127.0.0.1:8545}"
export MANAGER_PRIVATE_KEY="${MANAGER_PRIVATE_KEY:-0x0000000000000000000000000000000000000000000000000000000000000000}"
export LOTTERY_CONTRACT_ADDRESS="${LOTTERY_CONTRACT_ADDRESS:-0x0000000000000000000000000000000000000000}"

# Start backend
npx tsx backend/hono.ts
