// SPRINT 2 - Chat Controller (COMMENTED - READY TO ACTIVATE)

/* SPRINT 2 - UNCOMMENT TO ACTIVATE FULL CHAT CONTROLLER

import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { MessageService } from '../services/message.service';
import { SessionService } from '../services/session.service';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
  };
  sessionId?: string;
}

export class ChatController {
  private messageService: MessageService;
  private sessionService: SessionService;

  constructor() {
    this.messageService = new MessageService();
    this.sessionService = new SessionService();
  }

  // Create new chat session
  public createSession = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { metadata } = req.body;

      const session = await this.sessionService.createSession({
        userId,
        metadata: {
          ...metadata,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        }
      });

      logger.info(`Session created: ${session.sessionId} for user ${userId}`);

      res.status(201).json({
        sessionId: session.sessionId,
        status: session.status,
        createdAt: session.createdAt
      });

    } catch (error) {
      logger.error('Error creating session:', error);
      res.status(500).json({
        error: {
          code: 'SESSION_CREATION_ERROR',
          message: 'Failed to create session'
        }
      });
    }
  };

  // Get user sessions
  public getSessions = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await this.sessionService.getUserSessions(userId, page, limit);

      res.json({
        sessions: result.sessions,
        pagination: result.pagination
      });

    } catch (error) {
      logger.error('Error getting sessions:', error);
      res.status(500).json({
        error: {
          code: 'SESSION_FETCH_ERROR',
          message: 'Failed to fetch sessions'
        }
      });
    }
  };

  // Get specific session
  public getSession = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { sessionId } = req.params;

      const session = await this.sessionService.getSession(sessionId, userId);
      
      if (!session) {
        return res.status(404).json({
          error: {
            code: 'SESSION_NOT_FOUND',
            message: 'Session not found'
          }
        });
      }

      res.json(session);

    } catch (error) {
      logger.error('Error getting session:', error);
      res.status(500).json({
        error: {
          code: 'SESSION_FETCH_ERROR',
          message: 'Failed to fetch session'
        }
      });
    }
  };

  // Delete session
  public deleteSession = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { sessionId } = req.params;

      await this.sessionService.deleteSession(sessionId, userId);

      logger.info(`Session deleted: ${sessionId} by user ${userId}`);

      res.status(204).send();

    } catch (error) {
      logger.error('Error deleting session:', error);
      res.status(500).json({
        error: {
          code: 'SESSION_DELETION_ERROR',
          message: 'Failed to delete session'
        }
      });
    }
  };

  // Get messages from session
  public getMessages = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { sessionId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      // Verify user has access to this session
      const session = await this.sessionService.getSession(sessionId, userId);
      if (!session) {
        return res.status(404).json({
          error: {
            code: 'SESSION_NOT_FOUND',
            message: 'Session not found'
          }
        });
      }

      const result = await this.messageService.getSessionMessages(sessionId, page, limit);

      res.json({
        messages: result.messages,
        pagination: result.pagination
      });

    } catch (error) {
      logger.error('Error getting messages:', error);
      res.status(500).json({
        error: {
          code: 'MESSAGE_FETCH_ERROR',
          message: 'Failed to fetch messages'
        }
      });
    }
  };

  // Send message (REST endpoint - WebSocket is preferred for real-time)
  public sendMessage = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { sessionId } = req.params;
      const { content, type = 'user' } = req.body;

      // Verify user has access to this session
      const session = await this.sessionService.getSession(sessionId, userId);
      if (!session) {
        return res.status(404).json({
          error: {
            code: 'SESSION_NOT_FOUND',
            message: 'Session not found'
          }
        });
      }

      const result = await this.messageService.processMessage({
        content,
        sessionId,
        userId,
        type
      });

      res.status(201).json(result);

    } catch (error) {
      logger.error('Error sending message:', error);
      res.status(500).json({
        error: {
          code: 'MESSAGE_SEND_ERROR',
          message: 'Failed to send message'
        }
      });
    }
  };
}

*/

// SPRINT 1 - Placeholder export
export class ChatController {
  constructor() {
    // Placeholder for Sprint 1
  }
}