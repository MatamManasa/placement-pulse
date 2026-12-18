import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from './app.js';
import {
  connectDatabase,
  disconnectDatabase
} from './config/database.js';
import { validatedDemoApplications } from './services/demoData.js';
import { Application } from './models/Application.js';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

let mongo, server;
let shutdownPromise;

function shutdown() {
  if (shutdownPromise) return shutdownPromise;

  shutdownPromise = (async () => {
    if (server?.listening) {
      await new Promise((resolve, reject) =>
        server.close(error => error ? reject(error) : resolve())
      );
    }

    try {
      await disconnectDatabase();
    } finally {
      if (mongo) {
        try {
          await mongo.stop();
        } catch (error) {
          if (!error.message?.includes(
            'Cannot cleanup because "instance.mongodProcess" is still defined'
          )) {
            throw error;
          }

          await delay(500);
          await mongo.stop();
        }
      }
    }
  })();

  return shutdownPromise;
}

async function handleShutdown() {
  try {
    await shutdown();
    console.log('Demo stopped cleanly.');
    process.exit(0);
  } catch (error) {
    console.error('Demo shutdown failed:', error.message);
    process.exit(1);
  }
}

try {
  const isWindows = process.platform === 'win32';

  mongo = await MongoMemoryServer.create({
    instance: {
      ip: '127.0.0.1',
      args: isWindows ? [] : ['--nounixsocket']
    },
    ...(isWindows
      ? { spawn: { detached: true, windowsHide: true } }
      : {})
  });

  await connectDatabase(
    mongo.getUri('placement_pulse_demo')
  );

  await Application.insertMany(validatedDemoApplications());

  server = createApp().listen(5000, '127.0.0.1');

  await once(server, 'listening');

  console.log('Demo running at http://localhost:5000');

  process.on('SIGINT', handleShutdown);
  process.on('SIGTERM', handleShutdown);

} catch (error) {
  console.error('Demo failed:', error.message);

  try {
    await shutdown();
  } catch (cleanupError) {
    console.error('Cleanup failed:', cleanupError.message);
  }

  process.exitCode = 1;
}