#!/bin/bash

# Multilingual Voice to Text Converter - Installation Script
echo "🎙️ Setting up Multilingual Voice to Text Converter..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p src/assets

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the development server, run:"
echo "npm start"
echo ""
echo "Then open your browser and go to:"
echo "http://localhost:4200"
echo ""
echo "📋 Make sure to:"
echo "1. Use Chrome or Edge browser for best compatibility"
echo "2. Allow microphone access when prompted"
echo "3. Select your preferred language from the dropdown"
echo ""
echo "Happy voice-to-text converting! 🎙️✨"




