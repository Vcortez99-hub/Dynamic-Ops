// SPRINT 3 - Intelligent Cache Service (COMMENTED - READY TO ACTIVATE)

/* SPRINT 3 - UNCOMMENT TO ACTIVATE INTELLIGENT CACHING

import { createHash } from 'crypto';
import { logger } from '../utils/logger';
import { ExtractedParameters, Quote } from '@dynamic-ops/shared';

interface CacheEntry {
  data: any;
  timestamp: number;
  searchTime: number;
  totalResults: number;
  userId: string;
}

interface CacheStats {
  hits: number;
  misses: number;
  totalRequests: number;
  hitRate: number;
}

export class CacheService {
  private redisClient: any;
  private defaultTTL: number = 300; // 5 minutes
  private statsKey = 'cache:stats';

  constructor(redisClient: any) {
    this.redisClient = redisClient;
    this.initializeStats();
  }

  // Generate cache key from search parameters
  private generateCacheKey(parameters: ExtractedParameters, type: string = 'flight'): string {
    const normalizedParams = {
      type,
      origem: parameters.origem?.toLowerCase().trim(),
      destino: parameters.destino?.toLowerCase().trim(),
      dataIda: parameters.dataIda,
      dataVolta: parameters.dataVolta,
      passageiros: parameters.passageiros || 1,
      tipoTarifa: parameters.tipoTarifa || 'net',
      cliente: parameters.cliente?.toLowerCase().trim()
    };

    // Remove undefined/null values
    Object.keys(normalizedParams).forEach(key => {
      if (normalizedParams[key] === undefined || normalizedParams[key] === null) {
        delete normalizedParams[key];
      }
    });

    const hashInput = JSON.stringify(normalizedParams);
    const hash = createHash('md5').update(hashInput).digest('hex');
    
    return `quote:${type}:${hash}`;
  }

  // Store quote in cache
  async set(
    parameters: ExtractedParameters,
    data: any,
    userId: string,
    type: string = 'flight',
    customTTL?: number
  ): Promise<void> {
    try {
      const key = this.generateCacheKey(parameters, type);
      const entry: CacheEntry = {
        data,
        timestamp: Date.now(),
        searchTime: data.metadata?.searchTime || 0,
        totalResults: data.metadata?.totalResults || 0,
        userId
      };

      const ttl = customTTL || this.defaultTTL;
      await this.redisClient.setex(key, ttl, JSON.stringify(entry));

      logger.info('Quote cached successfully', {
        key,
        ttl,
        userId,
        totalResults: entry.totalResults
      });

    } catch (error) {
      logger.error('Error caching quote:', error);
    }
  }

  // Retrieve quote from cache
  async get(
    parameters: ExtractedParameters,
    userId: string,
    type: string = 'flight'
  ): Promise<any | null> {
    try {
      const key = this.generateCacheKey(parameters, type);
      const cached = await this.redisClient.get(key);

      if (!cached) {
        await this.updateStats('miss');
        return null;
      }

      const entry: CacheEntry = JSON.parse(cached);
      
      // Check if cache is still valid (additional validation)
      const age = (Date.now() - entry.timestamp) / 1000;
      if (age > this.defaultTTL) {
        await this.redisClient.del(key);
        await this.updateStats('miss');
        return null;
      }

      await this.updateStats('hit');

      // Mark as cached and return
      const result = {
        ...entry.data,
        metadata: {
          ...entry.data.metadata,
          cached: true,
          cacheAge: Math.round(age),
          originalSearchTime: entry.searchTime
        }
      };

      logger.info('Cache hit', {
        key,
        userId,
        age,
        totalResults: entry.totalResults
      });

      return result;

    } catch (error) {
      logger.error('Error retrieving from cache:', error);
      await this.updateStats('miss');
      return null;
    }
  }

  // Invalidate cache for specific parameters
  async invalidate(parameters: ExtractedParameters, type: string = 'flight'): Promise<void> {
    try {
      const key = this.generateCacheKey(parameters, type);
      await this.redisClient.del(key);
      
      logger.info('Cache invalidated', { key });
    } catch (error) {
      logger.error('Error invalidating cache:', error);
    }
  }

  // Invalidate cache by pattern (e.g., all flights for a user)
  async invalidatePattern(pattern: string): Promise<void> {
    try {
      const keys = await this.redisClient.keys(pattern);
      if (keys.length > 0) {
        await this.redisClient.del(keys);
        logger.info('Cache pattern invalidated', { pattern, keysDeleted: keys.length });
      }
    } catch (error) {
      logger.error('Error invalidating cache pattern:', error);
    }
  }

  // Get cache statistics
  async getStats(): Promise<CacheStats> {
    try {
      const stats = await this.redisClient.hgetall(this.statsKey);
      const hits = parseInt(stats.hits || '0');
      const misses = parseInt(stats.misses || '0');
      const totalRequests = hits + misses;
      
      return {
        hits,
        misses,
        totalRequests,
        hitRate: totalRequests > 0 ? Math.round((hits / totalRequests) * 100) / 100 : 0
      };
    } catch (error) {
      logger.error('Error getting cache stats:', error);
      return { hits: 0, misses: 0, totalRequests: 0, hitRate: 0 };
    }
  }

  // Update cache statistics
  private async updateStats(type: 'hit' | 'miss'): Promise<void> {
    try {
      await this.redisClient.hincrby(this.statsKey, type === 'hit' ? 'hits' : 'misses', 1);
    } catch (error) {
      logger.error('Error updating cache stats:', error);
    }
  }

  // Initialize cache statistics
  private async initializeStats(): Promise<void> {
    try {
      const exists = await this.redisClient.exists(this.statsKey);
      if (!exists) {
        await this.redisClient.hmset(this.statsKey, {
          hits: 0,
          misses: 0
        });
      }
    } catch (error) {
      logger.error('Error initializing cache stats:', error);
    }
  }

  // Warm up cache with popular routes
  async warmUpCache(popularRoutes: ExtractedParameters[]): Promise<void> {
    logger.info('Starting cache warm-up', { routesCount: popularRoutes.length });
    
    for (const route of popularRoutes) {
      try {
        // This would trigger a real search and cache the results
        // Implementation depends on the WoobaClient
        logger.info('Cache warm-up route processed', { 
          origem: route.origem, 
          destino: route.destino 
        });
      } catch (error) {
        logger.error('Error warming up cache route:', error);
      }
    }
  }

  // Clean expired entries (manual cleanup)
  async cleanupExpired(): Promise<void> {
    try {
      const pattern = 'quote:*';
      const keys = await this.redisClient.keys(pattern);
      let cleaned = 0;

      for (const key of keys) {
        const ttl = await this.redisClient.ttl(key);
        if (ttl === -1 || ttl === -2) { // No TTL or expired
          await this.redisClient.del(key);
          cleaned++;
        }
      }

      logger.info('Cache cleanup completed', { 
        keysChecked: keys.length, 
        keysDeleted: cleaned 
      });

    } catch (error) {
      logger.error('Error during cache cleanup:', error);
    }
  }

  // Get similar cached quotes (for recommendations)
  async getSimilarQuotes(
    parameters: ExtractedParameters,
    limit: number = 5
  ): Promise<any[]> {
    try {
      const pattern = `quote:flight:*`;
      const keys = await this.redisClient.keys(pattern);
      const similarQuotes = [];

      for (const key of keys.slice(0, limit)) {
        try {
          const cached = await this.redisClient.get(key);
          if (cached) {
            const entry: CacheEntry = JSON.parse(cached);
            
            // Simple similarity check (can be enhanced)
            if (this.isSimilarRoute(parameters, entry.data)) {
              similarQuotes.push({
                ...entry.data,
                similarity: this.calculateSimilarity(parameters, entry.data)
              });
            }
          }
        } catch (error) {
          // Skip this entry if parsing fails
          continue;
        }
      }

      return similarQuotes.sort((a, b) => b.similarity - a.similarity);

    } catch (error) {
      logger.error('Error getting similar quotes:', error);
      return [];
    }
  }

  private isSimilarRoute(params1: ExtractedParameters, cachedData: any): boolean {
    // Simple similarity logic - can be enhanced with fuzzy matching
    return (
      params1.origem?.toLowerCase() === cachedData.searchParameters?.origem?.toLowerCase() ||
      params1.destino?.toLowerCase() === cachedData.searchParameters?.destino?.toLowerCase()
    );
  }

  private calculateSimilarity(params1: ExtractedParameters, cachedData: any): number {
    let score = 0;
    const params2 = cachedData.searchParameters || {};

    if (params1.origem?.toLowerCase() === params2.origem?.toLowerCase()) score += 0.4;
    if (params1.destino?.toLowerCase() === params2.destino?.toLowerCase()) score += 0.4;
    if (params1.dataIda === params2.dataIda) score += 0.2;

    return score;
  }
}

*/

// SPRINT 1/2 - Placeholder export
export class CacheService {
  constructor(redisClient?: any) {
    // Placeholder for Sprint 1/2
  }

  async get(): Promise<null> {
    return null;
  }

  async set(): Promise<void> {
    // Placeholder
  }
}