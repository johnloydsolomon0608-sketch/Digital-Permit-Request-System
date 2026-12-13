require('dotenv').config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('replace-this')) {
  console.error('Set a private JWT_SECRET in backend/.env before starting the API.');
  process.exit(1);
}
const fs = require('node:fs');
const app = require('./app');
const { startAutomation } = require('./automation');
const port = Number(process.env.PORT || 3000);
const useHttps = Boolean(process.env.HTTPS_CERT && process.env.HTTPS_KEY);

function startListener(httpServer, label) {
  httpServer.listen(port, () => {
    console.log(`${label} Digital Permit API listening on port ${port}`);
    startAutomation();
  });
}

let server;
if (useHttps) {
  const https = require('node:https');
  const options = {
    cert: fs.readFileSync(process.env.HTTPS_CERT),
    key: fs.readFileSync(process.env.HTTPS_KEY)
  };
  server = https.createServer(options, app);
  startListener(server, 'HTTPS server (TLS):');
} else {
  server = app.listen(port, () => {
    console.log(`Digital Permit API listening at http://localhost:${port}`);
    startAutomation();
  });
}
process.on('SIGINT', () => server.close(() => process.exit(0)));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
