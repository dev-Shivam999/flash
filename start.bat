@echo off
REM FlashGet Kids Backend Startup Script for Windows

echo 🛡️ Starting FlashGet Kids Backend Server...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

REM Check if package.json exists
if not exist "package.json" (
    echo ❌ package.json not found. Please run this script from the project root directory.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
)

REM Create .env file if it doesn't exist
if not exist ".env" (
    echo ⚙️ Creating .env file...
    (
        echo PORT=3000
        echo NODE_ENV=development
        echo CORS_ORIGIN=*
    ) > .env
    echo ✅ .env file created with default settings
)

REM Start the server
echo 🚀 Starting server...
echo 📱 Web Dashboard: http://localhost:3000
echo 🔌 WebSocket: ws://localhost:3000
echo 📊 Health Check: http://localhost:3000/health
echo.
echo Press Ctrl+C to stop the server
echo.

npm start

pause
