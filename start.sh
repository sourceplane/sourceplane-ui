#!/bin/bash

# Sourceplane Website - Quick Start Script
# This script helps you get started quickly with local development

set -e

echo "🚀 Sourceplane Website - Quick Start"
echo "===================================="
echo ""

# Check Python availability
if command -v python3 &> /dev/null; then
    echo "✅ Python3 found"
    echo ""
    echo "Starting local development server on http://localhost:3000"
    echo "Press Ctrl+C to stop"
    echo ""
    python3 -m http.server 3000
    
elif command -v python &> /dev/null; then
    echo "✅ Python found"
    echo ""
    echo "Starting local development server on http://localhost:3000"
    echo "Press Ctrl+C to stop"
    echo ""
    python -m SimpleHTTPServer 3000

elif command -v node &> /dev/null; then
    echo "✅ Node.js found"
    echo "Installing http-server..."
    npm install -g http-server
    echo ""
    echo "Starting local development server on http://localhost:3000"
    echo "Press Ctrl+C to stop"
    echo ""
    http-server -p 3000

else
    echo "❌ No suitable server found"
    echo ""
    echo "Please install one of the following:"
    echo "  - Python 3: https://www.python.org/downloads/"
    echo "  - Node.js: https://nodejs.org/en/download/"
    echo ""
    echo "Then run this script again"
    exit 1
fi
