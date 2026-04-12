#!/bin/bash
#
# Quick start script for ModNLP Web Client local development
#

echo "=================================================="
echo "ModNLP Web Client - Development Setup"
echo "=================================================="
echo ""
echo "Step 1: Starting CORS Proxy Server..."
echo "        (Port 3000)"
echo ""

# Start the proxy server
node proxy-server.js &
PROXY_PID=$!

echo "✓ Proxy server started (PID: $PROXY_PID)"
echo ""
echo "Step 2: Open index.html with Live Server"
echo "        in VS Code or any local web server"
echo ""
echo "=================================================="
echo "Development Environment Ready!"
echo "=================================================="
echo ""
echo "To stop the proxy server, press Ctrl+C or run:"
echo "  kill $PROXY_PID"
echo ""
echo "Proxy logs:"
echo "--------------------------------------------------"

# Wait for the proxy process
wait $PROXY_PID
