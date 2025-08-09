import { Request, Response } from 'express';
import { createClient } from 'redis';
import mongoose from 'mongoose';

export interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  service: string;
  version: string;
  dependencies: {
    mongodb?: 'connected' | 'disconnected';
    redis?: 'connected' | 'disconnected';
    wooba_api?: 'available' | 'unavailable';
    openai_api?: 'available' | 'unavailable';
  };
  metrics: {
    uptime: number;
    memory: NodeJS.MemoryUsage;
    cpu: number;
  };
}

export const createHealthCheck = (serviceName: string, version: string = '1.0.0') => {
  return async (req: Request, res: Response) => {
    const health: HealthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: serviceName,
      version,
      dependencies: {},
      metrics: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage().user
      }
    };

    // Check MongoDB connection if available
    if (mongoose.connection.readyState !== 99) { // 99 = uninitialized
      if (mongoose.connection.readyState === 1) {
        health.dependencies.mongodb = 'connected';
      } else {
        health.dependencies.mongodb = 'disconnected';
        health.status = 'unhealthy';
      }
    }

    // Check Redis connection if available
    if (process.env.REDIS_URI) {
      try {
        const redisClient = createClient({ 
          url: process.env.REDIS_URI,
          password: process.env.REDIS_PASSWORD
        });
        await redisClient.connect();
        await redisClient.ping();
        health.dependencies.redis = 'connected';
        await redisClient.quit();
      } catch (error) {
        health.dependencies.redis = 'disconnected';
        health.status = 'unhealthy';
      }
    }

    // Check OpenAI API if this is classifier service
    if (serviceName === 'classifier-service' && process.env.OPENAI_API_KEY) {
      try {
        // Simple check - we'll just verify the API key format
        if (process.env.OPENAI_API_KEY.startsWith('sk-')) {
          health.dependencies.openai_api = 'available';
        } else {
          health.dependencies.openai_api = 'unavailable';
          health.status = 'unhealthy';
        }
      } catch (error) {
        health.dependencies.openai_api = 'unavailable';
        health.status = 'unhealthy';
      }
    }

    // Check Wooba API if this is wooba integration service
    if (serviceName === 'wooba-integration' && process.env.WOOBA_API_URL) {
      try {
        // For now, just check if URL and key are configured
        if (process.env.WOOBA_API_URL && process.env.WOOBA_API_KEY) {
          health.dependencies.wooba_api = 'available';
        } else {
          health.dependencies.wooba_api = 'unavailable';
          health.status = 'unhealthy';
        }
      } catch (error) {
        health.dependencies.wooba_api = 'unavailable';
        health.status = 'unhealthy';
      }
    }

    const statusCode = health.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(health);
  };
};