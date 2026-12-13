import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import Issue from './models/Issue.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createIssueRouter } from './routes/issueRoutes.js';

export function createApp({ IssueModel = Issue, clientOrigin = '*' } = {}) {
  const app = express();

  app.use(
    cors({
      origin: clientOrigin === '*' ? true : clientOrigin.split(',').map((s) => s.trim()),
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const dbReadyState = mongoose.connection.readyState;
    const dbStatusMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    res.json({
      status: 'ok',
      service: 'issueflow-backend',
      database: dbStatusMap[dbReadyState] || 'unknown',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/issues', createIssueRouter(IssueModel));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
