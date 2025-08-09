// SPRINT 2 - OpenAI Service for GPT-4o Integration (COMMENTED - READY TO ACTIVATE)

/* SPRINT 2 - UNCOMMENT TO ACTIVATE OPENAI INTEGRATION

import OpenAI from 'openai';
import { logger } from '../utils/logger';
import { IntentType, ExtractedParameters } from '@dynamic-ops/shared';

interface ClassificationResult {
  intent: IntentType;
  confidence: number;
  parameters: ExtractedParameters;
  reasoning?: string;
}

export class OpenAIService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async classifyIntent(message: string, context?: any): Promise<ClassificationResult> {
    try {
      const prompt = this.buildClassificationPrompt(message, context);
      
      const response = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt()
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS || '1000'),
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      logger.info('Intent classification completed', {
        intent: result.intent,
        confidence: result.confidence,
        messageLength: message.length
      });

      return {
        intent: result.intent,
        confidence: result.confidence,
        parameters: result.parameters || {},
        reasoning: result.reasoning
      };

    } catch (error) {
      logger.error('Error in OpenAI classification:', error);
      
      // Fallback classification
      return {
        intent: 'fora_de_escopo',
        confidence: 0.1,
        parameters: {},
        reasoning: 'Error in classification - using fallback'
      };
    }
  }

  private getSystemPrompt(): string {
    return `
Você é um especialista em classificação de intenções para um sistema de cotações de viagem.

Classifique a mensagem do usuário em uma das seguintes categorias:

1. **cotacao_viagem**: Solicitações de cotação de passagens, hotéis ou veículos
   - Exemplos: "Preciso de passagens para SP", "Quero um hotel no Rio"
   
2. **refinamento**: Modificações/filtros em cotações existentes  
   - Exemplos: "Ordenar por preço", "Só voos da manhã", "Filtrar por Gol"
   
3. **informacao_geral**: Perguntas gerais sobre viagens, destinos, etc.
   - Exemplos: "Qual o melhor mês para viajar?", "Preciso de visto?"
   
4. **fora_de_escopo**: Mensagens não relacionadas ao sistema
   - Exemplos: "Como está o tempo?", "Qual sua idade?"

REGRAS IMPORTANTES:
- Use APENAS as categorias listadas
- Para cotações, extraia TODOS os parâmetros possíveis
- Seja conservador na classificação (prefira fora_de_escopo se não tiver certeza)
- Responda SEMPRE em JSON válido

Formato de resposta JSON:
{
  "intent": "cotacao_viagem",
  "confidence": 0.95,
  "parameters": {
    "origem": "São Paulo",
    "destino": "Rio de Janeiro",
    "dataIda": "2025-09-15",
    "tipoViagem": "ida",
    "passageiros": 1
  },
  "reasoning": "Usuário solicita cotação de viagem com origem e destino específicos"
}
`;
  }

  private buildClassificationPrompt(message: string, context?: any): string {
    let prompt = `Classifique esta mensagem: "${message}"`;
    
    if (context) {
      prompt += `

Contexto da conversa:
- Intenção anterior: ${context.currentIntent || 'nenhuma'}
- Parâmetros ativos: ${JSON.stringify(context.activeParameters || {})}
- Histórico: ${context.conversationFlow?.length || 0} interações anteriores`;
    }

    return prompt;
  }

  // Extract parameters from refinement messages
  async extractParameters(message: string, currentParameters: ExtractedParameters): Promise<ExtractedParameters> {
    try {
      const prompt = `
Extraia parâmetros de refinamento desta mensagem: "${message}"

Parâmetros atuais: ${JSON.stringify(currentParameters)}

Identifique novos filtros, ordenações ou modificações e retorne apenas os parâmetros NOVOS ou MODIFICADOS em JSON.

Parâmetros possíveis:
- ordenacao: "preco_crescente" | "preco_decrescente" | "horario" | "duracao"
- companhia: nome da companhia aérea
- horario: "manha" | "tarde" | "noite" | "madrugada"  
- tipoTarifa: "net" | "comissionada" | "publica"

Resposta JSON:
`;

      const response = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          { role: 'user', content: prompt }
        ],
        max_tokens: 500,
        temperature: 0.1,
        response_format: { type: 'json_object' }
      });

      const extracted = JSON.parse(response.choices[0].message.content || '{}');
      
      return extracted;

    } catch (error) {
      logger.error('Error extracting parameters:', error);
      return {};
    }
  }
}

*/

// SPRINT 1 - Placeholder export
export class OpenAIService {
  constructor() {
    // Placeholder for Sprint 1
  }

  async classifyIntent(message: string) {
    // Mock implementation for Sprint 1
    return {
      intent: 'cotacao_viagem',
      confidence: 0.85,
      parameters: {},
      message: 'OpenAI service ready - Sprint 2 implementation commented and ready to activate'
    };
  }
}