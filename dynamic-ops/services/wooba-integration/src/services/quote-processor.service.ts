// SPRINT 3 - Advanced Quote Processing Service (COMMENTED - READY TO ACTIVATE)

/* SPRINT 3 - UNCOMMENT TO ACTIVATE ADVANCED QUOTE PROCESSING

import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import axios, { AxiosResponse } from 'axios';
import { logger } from '../utils/logger';
import { CacheService } from './cache.service';
import { WoobaClient } from './wooba-client.service';
import { QuoteFormatter } from './quote-formatter.service';
import { ExtractedParameters, Quote, WoobaQuoteResponse } from '@dynamic-ops/shared';

interface ProcessingContext {
  requestId: string;
  userId: string;
  sessionId: string;
  startTime: number;
  cacheService?: CacheService;
}

export class QuoteProcessor {
  private woobaClient: WoobaClient;
  private formatter: QuoteFormatter;
  private maxRetries: number = 3;
  private timeout: number = 30000; // 30 seconds

  constructor() {
    this.woobaClient = new WoobaClient();
    this.formatter = new QuoteFormatter();
  }

  // Process flight quote request
  async processFlightQuote(req: Request, res: Response): Promise<void> {
    const context = this.createProcessingContext(req);
    
    try {
      logger.info('Processing flight quote request', {
        requestId: context.requestId,
        userId: context.userId,
        sessionId: context.sessionId
      });

      // Extract and validate parameters
      const parameters = this.extractParameters(req.body);
      const validationResult = this.validateFlightParameters(parameters);
      
      if (!validationResult.isValid) {
        return this.sendError(res, 'INVALID_PARAMETERS', validationResult.errors, 400);
      }

      // Check cache first
      if (context.cacheService) {
        const cached = await context.cacheService.get(parameters, context.userId, 'flight');
        if (cached) {
          logger.info('Returning cached flight quotes', {
            requestId: context.requestId,
            cacheAge: cached.metadata.cacheAge
          });
          return this.sendResponse(res, cached, context);
        }
      }

      // Process real quote request
      const quoteResponse = await this.processWithRetry(
        () => this.woobaClient.searchFlights(parameters),
        context
      );

      // Format response
      const formattedResponse = await this.formatter.formatFlightQuotes(
        quoteResponse,
        parameters,
        context
      );

      // Cache the result
      if (context.cacheService && formattedResponse.quotes.length > 0) {
        await context.cacheService.set(
          parameters,
          formattedResponse,
          context.userId,
          'flight'
        );
      }

      // Send response
      this.sendResponse(res, formattedResponse, context);

    } catch (error) {
      await this.handleError(error, context, res);
    }
  }

  // Process hotel quote request
  async processHotelQuote(req: Request, res: Response): Promise<void> {
    const context = this.createProcessingContext(req);
    
    try {
      logger.info('Processing hotel quote request', {
        requestId: context.requestId,
        userId: context.userId
      });

      const parameters = this.extractParameters(req.body);
      const validationResult = this.validateHotelParameters(parameters);
      
      if (!validationResult.isValid) {
        return this.sendError(res, 'INVALID_PARAMETERS', validationResult.errors, 400);
      }

      // Check cache
      if (context.cacheService) {
        const cached = await context.cacheService.get(parameters, context.userId, 'hotel');
        if (cached) {
          return this.sendResponse(res, cached, context);
        }
      }

      // Process real quote request
      const quoteResponse = await this.processWithRetry(
        () => this.woobaClient.searchHotels(parameters),
        context
      );

      const formattedResponse = await this.formatter.formatHotelQuotes(
        quoteResponse,
        parameters,
        context
      );

      // Cache and send
      if (context.cacheService && formattedResponse.quotes.length > 0) {
        await context.cacheService.set(
          parameters,
          formattedResponse,
          context.userId,
          'hotel'
        );
      }

      this.sendResponse(res, formattedResponse, context);

    } catch (error) {
      await this.handleError(error, context, res);
    }
  }

  // Process car rental quote request
  async processCarQuote(req: Request, res: Response): Promise<void> {
    const context = this.createProcessingContext(req);
    
    try {
      logger.info('Processing car quote request', {
        requestId: context.requestId,
        userId: context.userId
      });

      const parameters = this.extractParameters(req.body);
      const validationResult = this.validateCarParameters(parameters);
      
      if (!validationResult.isValid) {
        return this.sendError(res, 'INVALID_PARAMETERS', validationResult.errors, 400);
      }

      // Check cache
      if (context.cacheService) {
        const cached = await context.cacheService.get(parameters, context.userId, 'car');
        if (cached) {
          return this.sendResponse(res, cached, context);
        }
      }

      // Process real quote request
      const quoteResponse = await this.processWithRetry(
        () => this.woobaClient.searchCars(parameters),
        context
      );

      const formattedResponse = await this.formatter.formatCarQuotes(
        quoteResponse,
        parameters,
        context
      );

      // Cache and send
      if (context.cacheService && formattedResponse.quotes.length > 0) {
        await context.cacheService.set(
          parameters,
          formattedResponse,
          context.userId,
          'car'
        );
      }

      this.sendResponse(res, formattedResponse, context);

    } catch (error) {
      await this.handleError(error, context, res);
    }
  }

  // Create processing context
  private createProcessingContext(req: Request): ProcessingContext {
    return {
      requestId: uuidv4(),
      userId: req.user?.id || 'anonymous',
      sessionId: req.body.sessionId || uuidv4(),
      startTime: Date.now(),
      cacheService: req.app.get('cacheService')
    };
  }

  // Extract parameters from request
  private extractParameters(body: any): ExtractedParameters {
    return {
      origem: body.origem,
      destino: body.destino,
      dataIda: body.dataIda,
      dataVolta: body.dataVolta,
      passageiros: body.passageiros || 1,
      tipoTarifa: body.tipoTarifa || 'net',
      tipoViagem: body.dataVolta ? 'ida_volta' : 'ida',
      cliente: body.cliente,
      ordenacao: body.ordenacao,
      companhia: body.companhia,
      horario: body.horario
    };
  }

  // Validate flight parameters
  private validateFlightParameters(params: ExtractedParameters): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!params.origem) errors.push('Origem é obrigatória');
    if (!params.destino) errors.push('Destino é obrigatório');
    if (!params.dataIda) errors.push('Data de ida é obrigatória');
    
    if (params.dataIda) {
      const dataIda = new Date(params.dataIda);
      if (dataIda < new Date()) {
        errors.push('Data de ida deve ser futura');
      }
    }

    if (params.dataVolta && params.dataIda) {
      const dataIda = new Date(params.dataIda);
      const dataVolta = new Date(params.dataVolta);
      if (dataVolta <= dataIda) {
        errors.push('Data de volta deve ser posterior à data de ida');
      }
    }

    if (params.passageiros && (params.passageiros < 1 || params.passageiros > 9)) {
      errors.push('Número de passageiros deve ser entre 1 e 9');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Validate hotel parameters
  private validateHotelParameters(params: ExtractedParameters): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!params.destino) errors.push('Destino é obrigatório');
    if (!params.dataIda) errors.push('Data de check-in é obrigatória');
    if (!params.dataVolta) errors.push('Data de check-out é obrigatória');

    if (params.dataIda && params.dataVolta) {
      const checkin = new Date(params.dataIda);
      const checkout = new Date(params.dataVolta);
      
      if (checkin < new Date()) {
        errors.push('Data de check-in deve ser futura');
      }
      
      if (checkout <= checkin) {
        errors.push('Data de check-out deve ser posterior ao check-in');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Validate car parameters
  private validateCarParameters(params: ExtractedParameters): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!params.destino) errors.push('Local de retirada é obrigatório');
    if (!params.dataIda) errors.push('Data de retirada é obrigatória');
    if (!params.dataVolta) errors.push('Data de devolução é obrigatória');

    if (params.dataIda && params.dataVolta) {
      const retirada = new Date(params.dataIda);
      const devolucao = new Date(params.dataVolta);
      
      if (retirada < new Date()) {
        errors.push('Data de retirada deve ser futura');
      }
      
      if (devolucao <= retirada) {
        errors.push('Data de devolução deve ser posterior à retirada');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Process with retry logic
  private async processWithRetry<T>(
    operation: () => Promise<T>,
    context: ProcessingContext,
    currentAttempt: number = 1
  ): Promise<T> {
    try {
      logger.info('Executing quote operation', {
        requestId: context.requestId,
        attempt: currentAttempt,
        maxRetries: this.maxRetries
      });

      return await operation();

    } catch (error) {
      logger.warn('Quote operation failed', {
        requestId: context.requestId,
        attempt: currentAttempt,
        error: error.message
      });

      if (currentAttempt < this.maxRetries) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, currentAttempt - 1) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        return this.processWithRetry(operation, context, currentAttempt + 1);
      }

      throw error;
    }
  }

  // Handle errors
  private async handleError(error: any, context: ProcessingContext, res: Response): Promise<void> {
    const processingTime = Date.now() - context.startTime;

    logger.error('Quote processing failed', {
      requestId: context.requestId,
      userId: context.userId,
      error: error.message,
      processingTime
    });

    // Check if we can provide cached fallback
    if (context.cacheService) {
      try {
        const cached = await this.getCachedFallback(context);
        if (cached) {
          cached.metadata.fallback = true;
          cached.metadata.originalError = error.message;
          return this.sendResponse(res, cached, context);
        }
      } catch (cacheError) {
        logger.error('Failed to get cached fallback', { error: cacheError.message });
      }
    }

    // Determine error type and status code
    let statusCode = 500;
    let errorCode = 'INTERNAL_ERROR';

    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      statusCode = 503;
      errorCode = 'SERVICE_UNAVAILABLE';
    } else if (error.response?.status === 401) {
      statusCode = 401;
      errorCode = 'AUTHENTICATION_FAILED';
    } else if (error.response?.status === 403) {
      statusCode = 403;
      errorCode = 'AUTHORIZATION_FAILED';
    } else if (error.response?.status >= 400 && error.response?.status < 500) {
      statusCode = 400;
      errorCode = 'BAD_REQUEST';
    }

    this.sendError(res, errorCode, [error.message], statusCode, context);
  }

  // Get cached fallback data
  private async getCachedFallback(context: ProcessingContext): Promise<any | null> {
    // Implementation would look for similar cached queries
    // This is a simplified version
    return null;
  }

  // Send successful response
  private sendResponse(res: Response, data: any, context: ProcessingContext): void {
    const processingTime = Date.now() - context.startTime;
    
    res.json({
      ...data,
      metadata: {
        ...data.metadata,
        processingTime,
        requestId: context.requestId,
        timestamp: new Date().toISOString()
      }
    });

    logger.info('Quote response sent', {
      requestId: context.requestId,
      processingTime,
      quotesCount: data.quotes?.length || 0
    });
  }

  // Send error response
  private sendError(
    res: Response,
    code: string,
    details: string[],
    statusCode: number = 500,
    context?: ProcessingContext
  ): void {
    const processingTime = context ? Date.now() - context.startTime : 0;

    res.status(statusCode).json({
      error: {
        code,
        message: this.getErrorMessage(code),
        details
      },
      metadata: {
        processingTime,
        requestId: context?.requestId,
        timestamp: new Date().toISOString()
      }
    });

    if (context) {
      logger.error('Error response sent', {
        requestId: context.requestId,
        code,
        statusCode,
        processingTime
      });
    }
  }

  // Get user-friendly error message
  private getErrorMessage(code: string): string {
    const messages: Record<string, string> = {
      'INVALID_PARAMETERS': 'Parâmetros inválidos na solicitação',
      'SERVICE_UNAVAILABLE': 'Serviço temporariamente indisponível. Tente novamente em alguns instantes.',
      'AUTHENTICATION_FAILED': 'Falha na autenticação com o serviço de cotações',
      'AUTHORIZATION_FAILED': 'Sem permissão para acessar o serviço de cotações',
      'BAD_REQUEST': 'Solicitação inválida',
      'INTERNAL_ERROR': 'Erro interno do servidor. Nossa equipe foi notificada.'
    };

    return messages[code] || 'Erro desconhecido';
  }
}

*/

// SPRINT 1/2 - Placeholder export
export class QuoteProcessor {
  constructor() {
    // Placeholder for Sprint 1/2
  }

  async processFlightQuote(req: any, res: any): Promise<void> {
    // Mock implementation for Sprint 1/2
    res.json({
      message: 'Quote processor ready - Sprint 3 implementation commented and ready to activate'
    });
  }
}