import { Server } from 'socket.io';
import { logger } from '../utils/logger';

// SPRINT 2 - WebSocket Service Implementation (COMMENTED)
/*
import jwt from 'jsonwebtoken';
import { JWTPayload } from '@dynamic-ops/shared';
import { MessageService } from './message.service';
import { ClassifierService } from './classifier.service';
*/

export class SocketService {
  private io: Server;
  private redisClient: any;

  constructor(io: Server, redisClient?: any) {
    this.io = io;
    this.redisClient = redisClient;
  }

  initialize() {
    // SPRINT 1 - Basic Socket.IO setup
    this.io.on('connection', (socket) => {
      logger.info(`Client connected: ${socket.id}`);

      // Basic ping/pong for connection testing
      socket.on('ping', () => {
        socket.emit('pong', { message: 'Socket connection working!', timestamp: new Date() });
      });

      socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`);
      });
    });

    /* SPRINT 2 - UNCOMMENT TO ACTIVATE FULL WEBSOCKET FUNCTIONALITY
    
    // Authentication middleware
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
        
        // Verify IP address hasn't changed
        if (decoded.ipAddress !== socket.request.connection.remoteAddress) {
          return next(new Error('IP address mismatch'));
        }

        socket.userId = decoded.sub;
        socket.sessionId = decoded.sessionId;
        socket.user = decoded.user;
        
        next();
      } catch (error) {
        next(new Error('Authentication failed'));
      }
    });

    // Connection handling
    this.io.on('connection', (socket) => {
      logger.info(`Authenticated user connected: ${socket.userId}`);

      // Join user to their personal room
      socket.join(`user:${socket.userId}`);

      // Handle chat messages
      socket.on('message', async (data) => {
        try {
          const messageService = new MessageService();
          const classifierService = new ClassifierService();
          
          // Process message through the pipeline
          const result = await messageService.processMessage({
            content: data.content,
            sessionId: data.sessionId || socket.sessionId,
            userId: socket.userId,
            type: 'user'
          });

          // Send response back to user
          socket.emit('message', result);
          
        } catch (error) {
          logger.error('Error processing message:', error);
          socket.emit('error', {
            code: 'MESSAGE_PROCESSING_ERROR',
            message: 'Failed to process message'
          });
        }
      });

      // Handle typing indicators
      socket.on('typing', (data) => {
        socket.to(`session:${data.sessionId}`).emit('typing', {
          userId: socket.userId,
          isTyping: data.isTyping
        });
      });

      // Handle session joining
      socket.on('join_session', (sessionId) => {
        socket.join(`session:${sessionId}`);
        logger.info(`User ${socket.userId} joined session ${sessionId}`);
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        logger.info(`User ${socket.userId} disconnected`);
        // Update user status to offline
        this.updateUserStatus(socket.userId, 'offline');
      });
    });

    */

    logger.info('Socket.IO service initialized');
  }

  /* SPRINT 2 - UNCOMMENT TO ACTIVATE HELPER METHODS
  
  private async updateUserStatus(userId: string, status: 'online' | 'offline') {
    if (this.redisClient) {
      await this.redisClient.hSet(`user:${userId}`, {
        status,
        lastSeen: new Date().toISOString()
      });
    }
  }

  // Broadcast message to all users in a session
  public broadcastToSession(sessionId: string, event: string, data: any) {
    this.io.to(`session:${sessionId}`).emit(event, data);
  }

  // Send message to specific user
  public sendToUser(userId: string, event: string, data: any) {
    this.io.to(`user:${userId}`).emit(event, data);
  }

  */
}

// SPRINT 2 - Extend Socket interface for TypeScript
/* SPRINT 2 - UNCOMMENT TO ACTIVATE SOCKET EXTENSIONS

declare module 'socket.io' {
  interface Socket {
    userId: string;
    sessionId: string;
    user: any;
  }
}

*/