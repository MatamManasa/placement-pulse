import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { Application } from './models/Application.js';
import { validatedDemoApplications } from './services/demoData.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

try {
  await connectDatabase(process.env.MONGODB_URI);
  if (await Application.countDocuments()) {
    console.log('Database already contains applications. Seed skipped to protect existing data.');
  } else {
    const demo = validatedDemoApplications();
    await Application.insertMany(demo);
    console.log(`Added ${demo.length} fictional demo applications.`);
  }
} catch (err) {
  console.error('Seeding failed:', err.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
