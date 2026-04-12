# Custom Gok Web

This repo integrates the Comfre visualization [4] into the GoK Web Interface. Original implementation of the implementation is available at https://genealogies.mvm.ed.ac.uk/webcli/ and the source code available at https://sourceforge.net/p/modnlp/code/ci/master/tree/).

# How to Run?
## Prerequisites:
- Node.js installed on your system (check with node --version)
- Live Server extension in VS Code (or any local web server)

## Instructions
1. Start the Proxy Server: Open a terminal in the webcli folder and run:
`node proxy-server.js`

2. Once the proxy is started, you will see a message "Proxy server running on: http://localhost:3000"

3. Verify Configuration: Make sure js/config.js has the correct setting:
const API_BASE_URL = 'http://localhost:3000';

4. Start Live Server: Right-click on index.html in VS Code. Select "Open with Live Server"
The web app should now load and display concordance data.

# References
[1] https://genealogiesofknowledge.net/software/

[2] https://sourceforge.net/p/modnlp/code/ci/master/tree/

[3] https://genealogies.mvm.ed.ac.uk/webcli/

[4] Sheehan S, Masoodian M, Luz S (2018) COMFRE: a visualization for comparing word frequencies in linguistic tasks. In: Catarci T, Leotta F, Marrella A, Mecella M (eds) Proceedings of Advanced Visual Interfaces AVI'18. Association for Computing Machinery (ACM), pp 36–40.
