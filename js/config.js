/**
 * Configuration for ModNLP Web Client
 * 
 * This file contains the base URL for the API server.
 * 
 * For local development with proxy:
 *   - Set API_BASE_URL to 'http://localhost:3000'
 *   - Run the proxy server: node proxy-server.js
 * 
 * For production:
 *   - Set API_BASE_URL to 'https://genealogies.mvm.ed.ac.uk'
 */

// Change this to 'http://localhost:3000' when developing locally with the proxy
// Change back to 'https://genealogies.mvm.ed.ac.uk' for production
const API_BASE_URL = 'http://localhost:3000';

// Export for use in main.js
window.API_BASE_URL = API_BASE_URL;
