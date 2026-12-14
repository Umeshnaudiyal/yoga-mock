const env = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/database');
const { ensureSeedData } = require('./scripts/seed');
const app = require('./app');

let server;

async function startServer() {
  try {
    await connectDatabase();

    if (env.autoSeedDemo) {
      await ensureSeedData();
    }

    server = app.listen(env.port, () => {
      console.log(`[Backend] VEDANTYOGKULAM JS server listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('[Startup Error]', error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[Backend] Received ${signal}. Closing cleanly...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();

