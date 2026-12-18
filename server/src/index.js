import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
const port = Number(process.env.PORT || 5000);

async function main() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535.');
  await connectDatabase(process.env.MONGODB_URI);
  const server = createApp().listen(port, () => console.log(`PlacementPulse API available on http://localhost:${port}`));
  server.on('error', async error => {
    console.error('Server failed:', error.message);
    await disconnectDatabase();
    process.exitCode = 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    });
  }
}

main().catch(async error => {
  console.error('Startup failed:', error.message);
  await disconnectDatabase();
  process.exitCode = 1;
});
