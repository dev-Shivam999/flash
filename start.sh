#!/bin/bash

# FlashGet Kids Backend Startup Script

echo "🛡️ Starting FlashGet Kids Backend Server..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found. Please run this script from the project root directory."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "⚙️ Creating .env file..."
    cat > .env << EOF
PORT=3000
NODE_ENV=development
CORS_ORIGIN=*
EOF
    echo "✅ .env file created with default settings"
fi

# Start the server
echo "🚀 Starting server..."
echo "📱 Web Dashboard: http://localhost:3000"
echo "🔌 WebSocket: ws://localhost:3000"
echo "📊 Health Check: http://localhost:3000/health"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

npm start
