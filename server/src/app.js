import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { applicationRepository } from './services/applicationRepository.js';
import { applicationRouter } from './routes/applications.js';
import { apiNotFound, errorHandler } from './middleware/errorHandler.js';

export function createApp({ repository = applicationRepository, isReady = () => mongoose.connection.readyState === 1 } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (req, res) => {
    const connected = isReady();
    res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', database: connected ? 'connected' : 'disconnected' });
  });
  // Prevent reads/writes while disconnected and return a clear API error.
  app.use('/api/applications', (req, res, next) => {
    if (!isReady()) return res.status(503).json({ error: { message: 'Database unavailable. Please try again later.' } });
    next();
  }, applicationRouter(repository));
  app.use('/api', apiNotFound);

  const distDirectory = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  if (existsSync(distDirectory)) app.use(express.static(distDirectory));

  app.use(errorHandler);
  return app;
}
