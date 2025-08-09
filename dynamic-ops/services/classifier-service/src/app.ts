import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createClient } from 'redis';
import { createHealthCheck } from '@dynamic-ops/shared';

/* SPRINT 2 - UNCOMMENT TO ACTIVATE FULL CLASSIFIER SERVICE
import { classifierRoutes } from './routes/classifier.routes';
import { logger } from './utils/logger';
*/

const app = express();
const PORT = process.env.PORT || 3002;
const SERVICE_NAME = 'classifier-service';

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

/* SPRINT 2 - UNCOMMENT TO ACTIVATE LOGGING
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});
*/

// Health check
app.get('/health', createHealthCheck(SERVICE_NAME));

/* SPRINT 2 - UNCOMMENT TO ACTIVATE API ROUTES
// API Routes
app.use('/api/classify', classifierRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
      requestId: req.headers['x-request-id']
    }
  });
});
*/

// SPRINT 1 - Basic classify endpoint
app.post('/api/classify/intent', (req, res) => {
  res.json({
    intent: 'cotacao_viagem',
    confidence: 0.85,
    parameters: {},
    message: 'Classifier service ready - Sprint 2 implementation commented and ready to activate'
  });
});

/* SPRINT 2 - UNCOMMENT TO ACTIVATE REDIS CONNECTION
// Initialize Redis connection
async function initializeServices() {
  try {
    if (process.env.REDIS_URI) {
      const redisClient = createClient({
        url: process.env.REDIS_URI,
        password: process.env.REDIS_PASSWORD
      });
      
      redisClient.on('error', (err) => {
        logger.error('Redis connection error:', err);
      });
      
      await redisClient.connect();
      logger.info('Connected to Redis');
      
      app.set('redis', redisClient);
    }

    app.listen(PORT, () => {
      logger.info(`🧠 Classifier Service running on port ${PORT}`);
      logger.info(`📊 Health check: http://localhost:${PORT}/health`);
      logger.info(`🤖 OpenAI GPT-4o ready for classification`);
    });

  } catch (error) {
    logger.error('Failed to initialize services:', error);
    process.exit(1);
  }
}

initializeServices().catch((error) => {
  logger.error('Failed to start service:', error);
  process.exit(1);
});
*/

// SPRINT 1 - Simple startup
app.listen(PORT, () => {
  console.log(`🧠 Classifier Service running on port ${PORT}`);
  console.log(`📋 Sprint 2 features ready to activate!`);
});