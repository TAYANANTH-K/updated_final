@echo off
echo 🎙️ Setting up Multilingual Voice to Text Converter...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    echo Visit: https://nodejs.org/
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

echo ✅ Node.js and npm are installed

REM Install dependencies
echo 📦 Installing dependencies...
npm install

if %errorlevel% equ 0 (
    echo ✅ Dependencies installed successfully
) else (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

REM Create necessary directories
echo 📁 Creating necessary directories...
if not exist "src\assets" mkdir "src\assets"

echo.
echo 🎉 Setup complete!
echo.
echo To start the development server, run:
echo npm start
echo.
echo Then open your browser and go to:
echo http://localhost:4200
echo.
echo 📋 Make sure to:
echo 1. Use Chrome or Edge browser for best compatibility
echo 2. Allow microphone access when prompted
echo 3. Select your preferred language from the dropdown
echo.
echo Happy voice-to-text converting! 🎙️✨
pause




