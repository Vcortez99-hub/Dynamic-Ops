// SPRINT 3 - Wooba Integration Routes (COMMENTED - READY TO ACTIVATE)

/* SPRINT 3 - UNCOMMENT TO ACTIVATE WOOBA API ROUTES

import express, { Request, Response, NextFunction } from 'express';
import { QuoteProcessor } from '../services/quote-processor.service';
import { WoobaClient } from '../services/wooba-client.service';
import { CacheService } from '../services/cache.service';
import { logger } from '../utils/logger';

const router = express.Router();

// Initialize services
const quoteProcessor = new QuoteProcessor();
const woobaClient = new WoobaClient();

// Middleware for request logging
router.use((req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || Math.random().toString(36).substring(7);
  
  req.requestId = requestId;
  req.startTime = startTime;

  logger.info('Wooba API request started', {
    requestId,
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Log response
  res.on('finish', () => {
    const processingTime = Date.now() - startTime;
    logger.info('Wooba API request completed', {
      requestId,
      statusCode: res.statusCode,
      processingTime
    });
  });

  next();
});

// Rate limiting middleware
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const clientId = req.ip + (req.user?.id || 'anonymous');
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const maxRequests = 100; // Max requests per minute

  const clientData = rateLimitMap.get(clientId);
  
  if (!clientData || now > clientData.resetTime) {
    rateLimitMap.set(clientId, { count: 1, resetTime: now + windowMs });
    return next();
  }

  if (clientData.count >= maxRequests) {
    logger.warn('Rate limit exceeded', { clientId, count: clientData.count });
    return res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((clientData.resetTime - now) / 1000)
      }
    });
  }

  clientData.count++;
  next();
};

router.use(rateLimiter);

// Flight quotes endpoint
router.post('/quotes/flights', async (req: Request, res: Response) => {
  try {
    await quoteProcessor.processFlightQuote(req, res);
  } catch (error) {
    logger.error('Flight quotes endpoint error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to process flight quote request'
      }
    });
  }
});

// Hotel quotes endpoint
router.post('/quotes/hotels', async (req: Request, res: Response) => {
  try {
    await quoteProcessor.processHotelQuote(req, res);
  } catch (error) {
    logger.error('Hotel quotes endpoint error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to process hotel quote request'
      }
    });
  }
});

// Car quotes endpoint
router.post('/quotes/cars', async (req: Request, res: Response) => {
  try {
    await quoteProcessor.processCarQuote(req, res);
  } catch (error) {
    logger.error('Car quotes endpoint error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to process car quote request'
      }
    });
  }
});

// Get quote details
router.get('/quotes/:quoteId', async (req: Request, res: Response) => {
  try {
    const { quoteId } = req.params;
    const { type } = req.query;

    if (!type || !['flight', 'hotel', 'car'].includes(type as string)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_QUOTE_TYPE',
          message: 'Quote type must be flight, hotel, or car'
        }
      });
    }

    logger.info('Getting quote details', { 
      requestId: req.requestId, 
      quoteId, 
      type 
    });

    // This would typically fetch from cache or database
    const cacheService: CacheService = req.app.get('cacheService');
    
    // For now, return a placeholder response
    res.json({
      quoteId,
      type,
      status: 'active',
      message: 'Quote details endpoint - implementation ready for Sprint 3'
    });

  } catch (error) {
    logger.error('Get quote details error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get quote details'
      }
    });
  }
});

// Create booking
router.post('/bookings', async (req: Request, res: Response) => {
  try {
    const { quoteId, type, passengerData, paymentData } = req.body;

    if (!quoteId || !type || !['flight', 'hotel', 'car'].includes(type)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_BOOKING_REQUEST',
          message: 'Valid quoteId and type (flight/hotel/car) are required'
        }
      });
    }

    logger.info('Creating booking', { 
      requestId: req.requestId, 
      quoteId, 
      type,
      userId: req.user?.id
    });

    const bookingResult = await woobaClient.createBooking(quoteId, type, {
      passengerData,
      paymentData,
      userId: req.user?.id,
      sessionId: req.body.sessionId
    });

    res.json({
      success: true,
      ...bookingResult,
      metadata: {
        requestId: req.requestId,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Create booking error:', error);
    res.status(500).json({
      error: {
        code: 'BOOKING_FAILED',
        message: 'Failed to create booking'
      }
    });
  }
});

// Get booking status
router.get('/bookings/:bookingId', async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { type } = req.query;

    if (!type || !['flight', 'hotel', 'car'].includes(type as string)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_BOOKING_TYPE',
          message: 'Booking type must be flight, hotel, or car'
        }
      });
    }

    logger.info('Getting booking details', { 
      requestId: req.requestId, 
      bookingId, 
      type 
    });

    const bookingDetails = await woobaClient.getBookingDetails(bookingId, type as any);

    res.json({
      ...bookingDetails,
      metadata: {
        requestId: req.requestId,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Get booking details error:', error);
    res.status(500).json({
      error: {
        code: 'BOOKING_FETCH_FAILED',
        message: 'Failed to get booking details'
      }
    });
  }
});

// Cancel booking
router.delete('/bookings/:bookingId', async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { type, reason } = req.body;

    if (!type || !['flight', 'hotel', 'car'].includes(type)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_CANCELLATION_REQUEST',
          message: 'Valid type (flight/hotel/car) is required for cancellation'
        }
      });
    }

    logger.info('Canceling booking', { 
      requestId: req.requestId, 
      bookingId, 
      type,
      reason,
      userId: req.user?.id
    });

    const cancellationResult = await woobaClient.cancelBooking(bookingId, type);

    res.json({
      ...cancellationResult,
      metadata: {
        requestId: req.requestId,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Cancel booking error:', error);
    res.status(500).json({
      error: {
        code: 'CANCELLATION_FAILED',
        message: 'Failed to cancel booking'
      }
    });
  }
});

// Health check endpoint
router.get('/health', async (req: Request, res: Response) => {
  try {
    const woobaHealthy = await woobaClient.healthCheck();
    const cacheService: CacheService = req.app.get('cacheService');
    const cacheStats = cacheService ? await cacheService.getStats() : null;

    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        wooba: woobaHealthy ? 'healthy' : 'unhealthy',
        cache: cacheStats ? 'healthy' : 'unavailable'
      },
      cache: cacheStats,
      version: '3.0.0'
    });

  } catch (error) {
    logger.error('Health check error:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Get API status and statistics
router.get('/status', async (req: Request, res: Response) => {
  try {
    const woobaStatus = await woobaClient.getApiStatus();
    const cacheService: CacheService = req.app.get('cacheService');
    const cacheStats = cacheService ? await cacheService.getStats() : null;

    res.json({
      wooba: woobaStatus,
      cache: cacheStats,
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: '3.0.0',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Status endpoint error:', error);
    res.status(500).json({
      error: {
        code: 'STATUS_FETCH_FAILED',
        message: 'Failed to get service status'
      }
    });
  }
});

// Cache management endpoints (admin only)
router.post('/cache/invalidate', async (req: Request, res: Response) => {
  try {
    // This would typically check for admin role
    if (!req.user?.roles?.includes('admin')) {
      return res.status(403).json({
        error: {
          code: 'INSUFFICIENT_PERMISSIONS',
          message: 'Admin access required'
        }
      });
    }

    const { pattern } = req.body;
    const cacheService: CacheService = req.app.get('cacheService');

    if (!cacheService) {
      return res.status(503).json({
        error: {
          code: 'CACHE_UNAVAILABLE',
          message: 'Cache service not available'
        }
      });
    }

    if (pattern) {
      await cacheService.invalidatePattern(pattern);
    } else {
      await cacheService.cleanupExpired();
    }

    logger.info('Cache invalidated', { 
      requestId: req.requestId, 
      pattern,
      userId: req.user.id 
    });

    res.json({
      success: true,
      message: pattern ? `Cache pattern '${pattern}' invalidated` : 'Expired cache entries cleaned up'
    });

  } catch (error) {
    logger.error('Cache invalidation error:', error);
    res.status(500).json({
      error: {
        code: 'CACHE_INVALIDATION_FAILED',
        message: 'Failed to invalidate cache'
      }
    });
  }
});

// Error handling middleware
router.use((error: any, req: Request, res: Response, next: NextFunction) => {
  const processingTime = req.startTime ? Date.now() - req.startTime : 0;
  
  logger.error('Wooba routes error:', {
    requestId: req.requestId,
    error: error.message,
    stack: error.stack,
    processingTime
  });

  res.status(error.status || 500).json({
    error: {
      code: error.code || 'INTERNAL_ERROR',
      message: error.message || 'Internal server error',
      requestId: req.requestId
    },
    metadata: {
      processingTime,
      timestamp: new Date().toISOString()
    }
  });
});

export { router as woobaRoutes };

*/

// SPRINT 1/2 - Placeholder routes
import express from 'express';
const router = express.Router();

// Mock routes for Sprint 1/2
router.post('/quotes/flights', (req, res) => {
  res.json({
    message: 'Wooba routes ready - Sprint 3 implementation commented and ready to activate'
  });
});

router.post('/quotes/hotels', (req, res) => {
  res.json({
    message: 'Wooba routes ready - Sprint 3 implementation commented and ready to activate'
  });
});

router.post('/quotes/cars', (req, res) => {
  res.json({
    message: 'Wooba routes ready - Sprint 3 implementation commented and ready to activate'
  });
});

export { router as woobaRoutes };