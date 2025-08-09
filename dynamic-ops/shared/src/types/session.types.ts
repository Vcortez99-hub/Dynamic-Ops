export interface Session {
  _id: string;
  sessionId: string;
  userId: string;
  status: 'active' | 'inactive' | 'archived';
  totalMessages: number;
  lastActivity: Date;
  metadata?: {
    userAgent?: string;
    ipAddress?: string;
    deviceType?: string;
  };
  createdAt: Date;
}

export interface CreateSessionRequest {
  metadata?: {
    userAgent?: string;
    deviceType?: string;
  };
}

export interface SessionResponse {
  sessionId: string;
  status: string;
  createdAt: Date;
}