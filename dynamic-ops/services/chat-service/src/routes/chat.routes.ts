import { Router } from 'express';
import { logger } from '../utils/logger';

const router = Router();

// SPRINT 1 - Basic test routes
router.get('/test', (req, res) => {
  res.json({
    message: 'Chat service is working!',
    timestamp: new Date(),
    service: 'chat-service'
  });
});

/* SPRINT 2 - UNCOMMENT TO ACTIVATE FULL CHAT API

import { ChatController } from '../controllers/chat.controller';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken, requirePermission } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { rateLimiter } from '../middleware/rate-limit.middleware';

const chatController = new ChatController();
const authController = new AuthController();

// Authentication routes
router.post('/auth/login', 
  rateLimiter('auth'), 
  validateRequest('login'),
  authController.login
);

router.post('/auth/refresh', 
  rateLimiter('auth'),
  validateRequest('refreshToken'),
  authController.refreshToken
);

router.post('/auth/logout',
  authenticateToken,
  authController.logout
);

// Session management routes
router.post('/sessions',
  authenticateToken,
  requirePermission('chat:write'),
  rateLimiter('user'),
  chatController.createSession
);

router.get('/sessions',
  authenticateToken,
  requirePermission('chat:read'),
  rateLimiter('user'),
  chatController.getSessions
);

router.get('/sessions/:sessionId',
  authenticateToken,
  requirePermission('chat:read'),
  rateLimiter('user'),
  chatController.getSession
);

router.delete('/sessions/:sessionId',
  authenticateToken,
  requirePermission('chat:write'),
  rateLimiter('user'),
  chatController.deleteSession
);

// Message routes
router.get('/sessions/:sessionId/messages',
  authenticateToken,
  requirePermission('chat:read'),
  rateLimiter('user'),
  chatController.getMessages
);

router.post('/sessions/:sessionId/messages',
  authenticateToken,
  requirePermission('chat:write'),
  rateLimiter('user'),
  validateRequest('message'),
  chatController.sendMessage
);

// User routes
router.get('/users/me',
  authenticateToken,
  authController.getProfile
);

*/

export { router as chatRoutes };