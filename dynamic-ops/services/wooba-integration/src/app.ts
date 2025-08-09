import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createHealthCheck } from '@dynamic-ops/shared';

/* SPRINT 3 - UNCOMMENT TO ACTIVATE FULL WOOBA INTEGRATION
import mongoose from 'mongoose';
import { createClient } from 'redis';
import { woobaRoutes } from './routes/wooba.routes';
import { logger } from './utils/logger';
import { CacheService } from './services/cache.service';
import { QuoteProcessor } from './services/quote-processor.service';
*/

const app = express();
const PORT = process.env.PORT || 3003;
const SERVICE_NAME = 'wooba-integration';

app.use(helmet());
app.use(cors());
app.use(express.json());

/* SPRINT 3 - UNCOMMENT TO ACTIVATE LOGGING
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});
*/

app.get('/health', createHealthCheck(SERVICE_NAME));

/* SPRINT 3 - UNCOMMENT TO ACTIVATE FULL API ROUTES
// API Routes
app.use('/api/wooba', woobaRoutes);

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

// SPRINT 1/2 - Mock endpoints
app.post('/api/wooba/quotes/flights', (req, res) => {
  /* SPRINT 3 - UNCOMMENT TO ACTIVATE REAL PROCESSING
  const quoteProcessor = new QuoteProcessor();
  return quoteProcessor.processFlightQuote(req, res);
  */
  
  // Mock response for Sprint 1/2
  res.json({
    quoteId: 'quote-123',
    status: 'success',
    quotes: [
      {
        id: 'flight-1',
        provider: 'Mock Airline',
        price: 450.00,
        currency: 'BRL',
        details: {
          departure: { airport: 'GRU', time: '08:00', date: req.body.dataIda || '2025-09-15' },
          arrival: { airport: 'GIG', time: '09:30', date: req.body.dataIda || '2025-09-15' }
        }
      }
    ],
    metadata: {
      searchTime: 1500,
      totalResults: 1,
      cached: false
    },
    message: 'Wooba integration ready - Sprint 3 full implementation commented and ready to activate'
  });
});

/* SPRINT 3 - UNCOMMENT TO ACTIVATE FULL INITIALIZATION
async function initializeServices() {
  try {
    // Connect to MongoDB
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      logger.info('Connected to MongoDB');
    }

    // Connect to Redis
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
      
      // Initialize cache service
      const cacheService = new CacheService(redisClient);
      app.set('cacheService', cacheService);
    }

    app.listen(PORT, () => {
      logger.info(`✈️ Wooba Integration Service running on port ${PORT}`);
      logger.info(`📊 Health check: http://localhost:${PORT}/health`);
      logger.info(`🔗 Wooba API integration ready`);
      logger.info(`🗄️ Intelligent caching enabled (5min TTL)`);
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

// SPRINT 1/2 - Simple startup
app.listen(PORT, () => {
  console.log(`✈️ Wooba Integration running on port ${PORT}`);
  console.log(`📋 Sprint 3 features ready to activate!`);
});