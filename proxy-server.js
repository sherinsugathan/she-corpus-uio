/**
 * Simple CORS Proxy Server
 * 
 * This proxy server forwards requests from the local web app to the remote ModNLP server
 * at genealogies.mvm.ed.ac.uk, solving CORS issues when developing locally.
 * 
 * Usage:
 *   1. Run: node proxy-server.js
 *   2. The proxy will listen on http://localhost:3000
 *   3. Update main.js to use 'http://localhost:3000' instead of 'https://genealogies.mvm.ed.ac.uk'
 */

const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 3000;
const TARGET_HOST = 'genealogies.mvm.ed.ac.uk';

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);

  // Parse the URL
  const parsedUrl = url.parse(req.url);

  // Proxy options
  const options = {
    hostname: TARGET_HOST,
    port: 443,
    path: parsedUrl.path,
    method: req.method,
    headers: {
      ...req.headers,
      host: TARGET_HOST
    }
  };

  // Forward the request to the target server
  const proxyReq = https.request(options, (proxyRes) => {
    console.log(`  → Status: ${proxyRes.statusCode}`);

    // Copy response headers
    res.writeHead(proxyRes.statusCode, proxyRes.headers);

    // Pipe the response back to the client
    proxyRes.pipe(res);
  });

  // Handle proxy errors
  proxyReq.on('error', (err) => {
    console.error(`  → Error: ${err.message}`);
    res.writeHead(500);
    res.end(`Proxy Error: ${err.message}`);
  });

  // Pipe the request body to the proxy request
  req.pipe(proxyReq);
});

server.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('ModNLP CORS Proxy Server');
  console.log('='.repeat(60));
  console.log(`Proxy server running on: http://localhost:${PORT}`);
  console.log(`Forwarding requests to: https://${TARGET_HOST}`);
  console.log('');
  console.log('Press Ctrl+C to stop the server');
  console.log('='.repeat(60));
});
