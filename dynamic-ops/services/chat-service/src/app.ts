import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import { createHealthCheck } from '@dynamic-ops/shared';

import { chatRoutes } from './routes/chat.routes';
import { SocketService } from './services/socket.service';
import { logger } from './utils/logger';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.REACT_APP_API_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

const PORT = process.env.PORT || 3001;
const SERVICE_NAME = 'chat-service';

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

// Health check endpoint
app.get('/health', createHealthCheck(SERVICE_NAME));

// API Routes
app.use('/api/chat', chatRoutes);
app.use('/api/auth', chatRoutes); // Auth routes handled by chat service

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

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: {
      code: 'RESOURCE_NOT_FOUND',
      message: 'The requested resource was not found'
    }
  });
});

// Initialize services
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
      
      // Make Redis client available globally
      app.set('redis', redisClient);
    }

    // Initialize Socket.IO service
    const socketService = new SocketService(io, app.get('redis'));
    socketService.initialize();
    logger.info('Socket.IO service initialized');

    // Start server
    server.listen(PORT, () => {
      logger.info(`🚀 Chat Service running on port ${PORT}`);
      logger.info(`📊 Health check: http://localhost:${PORT}/health`);
      logger.info(`🔌 WebSocket ready for connections`);
    });

  } catch (error) {
    logger.error('Failed to initialize services:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  
  server.close(() => {
    logger.info('HTTP server closed');
  });
  
  await mongoose.connection.close();
  logger.info('MongoDB connection closed');
  
  const redis = app.get('redis');
  if (redis) {
    await redis.quit();
    logger.info('Redis connection closed');
  }
  
  process.exit(0);
});

// Initialize and start
initializeServices().catch((error) => {
  logger.error('Failed to start service:', error);
  process.exit(1);
});