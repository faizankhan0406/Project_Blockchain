#!/bin/bash

# Quick Start Script for Windows/Mac/Linux
# Run this to start both backend and frontend in one go

echo "🚀 Starting Blockchain Lottery DApp..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    echo "Download from: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found."
    exit 1
fi

echo "✅ npm found: $(npm --version)"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo "✅ Dependencies installed"
    echo ""
fi

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo "🔧 Creating .env.local with default values..."
    cat > .env.local << 'EOF'
# Backend Configuration
RPC_URL=http://127.0.0.1:8545
MANAGER_PRIVATE_KEY=0x0000000000000000000000000000000000000000000000000000000000000000
LOTTERY_CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000

# Frontend Configuration
EXPO_PUBLIC_RORK_API_BASE_URL=http://localhost:3000
EOF
    echo "✅ .env.local created"
    echo ""
fi

echo "======================================"
echo "  Starting Backend..."
echo "======================================"
echo ""
echo "Backend will run on: http://localhost:3000"
echo "API Health Check: curl http://localhost:3000"
echo ""

# Start backend in background
npx tsx backend/hono.ts &
BACKEND_PID=$!

# Wait for backend to start
sleep 2

# Check if backend started successfully
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Failed to start backend"
    exit 1
fi

echo "✅ Backend started (PID: $BACKEND_PID)"
echo ""

# Wait a bit more for server to fully initialize
sleep 1

# Try to connect to backend
if command -v curl &> /dev/null; then
    if curl -s http://localhost:3000 > /dev/null; then
        echo "✅ Backend is responding"
    else
        echo "⚠️  Backend may not be ready yet"
    fi
fi

echo ""
echo "======================================"
echo "  Starting Frontend..."
echo "======================================"
echo ""
echo "Choose how to run the frontend:"
echo ""
echo "Options:"
echo "  i  - iOS simulator"
echo "  a  - Android emulator"
echo "  w  - Web browser"
echo "  s  - Send to phone (scan QR code)"
echo ""

# Start frontend
expo start

# Cleanup
kill $BACKEND_PID 2>/dev/null
echo ""
echo "👋 Goodbye!"
