# Arquitetura - Detalhes dos Microserviços

## 📋 Índice
- [Chat Service](#chat-service)
- [Classifier Service](#classifier-service)
- [Wooba Integration Service](#wooba-integration-service)
- [Context Service](#context-service)
- [API Gateway](#api-gateway)
- [Comunicação Entre Serviços](#comunicação-entre-serviços)

## Chat Service

### **Responsabilidades**
- Interface WebSocket com o frontend
- Gerenciamento de sessões de chat
- Roteamento de mensagens
- Formatação de respostas
- Rate limiting por usuário

### **Tecnologias**
- Node.js + Express + TypeScript
- Socket.IO para WebSockets
- MongoDB para histórico de mensagens
- Redis para sessões ativas

### **Estrutura de Diretórios**
```
chat-service/
├── src/
│   ├── controllers/
│   │   ├── ChatController.ts
│   │   └── SessionController.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── rateLimiter.ts
│   │   └── validation.ts
│   ├── models/
│   │   ├── Message.ts
│   │   └── Session.ts
│   ├── services/
│   │   ├── SocketService.ts
│   │   └── MessageService.ts
│   ├── routes/
│   │   └── chat.ts
│   └── app.ts
├── tests/
├── Dockerfile
└── package.json
```

### **APIs Principais**

#### WebSocket Events
```typescript
// Cliente → Servidor
interface ClientEvents {
  'message': (data: MessageInput) => void;
  'typing': (data: TypingIndicator) => void;
  'join_session': (sessionId: string) => void;
}

// Servidor → Cliente  
interface ServerEvents {
  'message': (data: MessageOutput) => void;
  'typing': (data: TypingIndicator) => void;
  'error': (error: ErrorResponse) => void;
  'session_joined': (sessionId: string) => void;
}
```

#### REST Endpoints
- `GET /api/chat/sessions` - Lista sessões do usuário
- `GET /api/chat/sessions/:id/messages` - Histórico de mensagens
- `POST /api/chat/sessions` - Cria nova sessão
- `DELETE /api/chat/sessions/:id` - Encerra sessão

### **Models**
```typescript
interface Message {
  id: string;
  sessionId: string;
  userId: string;
  content: string;
  type: 'user' | 'assistant' | 'system';
  timestamp: Date;
  metadata?: {
    intent?: string;
    processingTime?: number;
    source?: 'wooba' | 'openai' | 'system';
  };
}

interface Session {
  id: string;
  userId: string;
  status: 'active' | 'inactive' | 'archived';
  createdAt: Date;
  lastActivity: Date;
  metadata?: {
    lastIntent?: string;
    totalMessages?: number;
  };
}
```

---

## Classifier Service

### **Responsabilidades**
- Análise de intenção das mensagens
- Extração de parâmetros (origem, destino, datas, etc.)
- Classificação de contexto (cotação, refinamento, geral)
- Cache de classificações frequentes

### **Tecnologias**
- Node.js + Express + TypeScript
- OpenAI GPT-4o API
- Redis para cache de classificações
- Winston para logging

### **Estrutura de Diretórios**
```
classifier-service/
├── src/
│   ├── controllers/
│   │   └── ClassifierController.ts
│   ├── services/
│   │   ├── IntentClassifier.ts
│   │   ├── ParameterExtractor.ts
│   │   └── OpenAIService.ts
│   ├── models/
│   │   ├── Intent.ts
│   │   └── Parameters.ts
│   ├── prompts/
│   │   ├── intentClassification.ts
│   │   └── parameterExtraction.ts
│   ├── utils/
│   │   └── cache.ts
│   └── app.ts
├── tests/
├── Dockerfile
└── package.json
```

### **APIs Principais**

#### REST Endpoints
- `POST /api/classify/intent` - Classifica intenção
- `POST /api/classify/parameters` - Extrai parâmetros
- `POST /api/classify/full` - Classificação completa
- `GET /api/classify/health` - Health check

### **Models**
```typescript
interface IntentClassificationRequest {
  message: string;
  context?: ConversationContext;
  userId: string;
}

interface IntentClassificationResponse {
  intent: IntentType;
  confidence: number;
  parameters: ExtractedParameters;
  needsRefinement: boolean;
}

type IntentType = 
  | 'cotacao_viagem'
  | 'refinamento'
  | 'informacao_geral'
  | 'fora_de_escopo';

interface ExtractedParameters {
  origem?: string;
  destino?: string;
  dataIda?: string;
  dataVolta?: string;
  tipoTarifa?: 'net' | 'comissionada' | 'publica';
  tipoViagem?: 'ida' | 'ida_volta';
  passageiros?: number;
  cliente?: string;
  preferencias?: string[];
}
```

### **Prompts de IA**
```typescript
export const INTENT_CLASSIFICATION_PROMPT = `
Você é um especialista em classificação de intenções para um sistema de cotações de viagem.

Classifique a mensagem do usuário em uma das seguintes categorias:

1. cotacao_viagem: Solicitações de cotação de passagens, hotéis ou veículos
2. refinamento: Modificações/filtros em cotações existentes
3. informacao_geral: Perguntas gerais sobre viagens, destinos, etc.
4. fora_de_escopo: Mensagens não relacionadas ao sistema

Regras importantes:
- Use APENAS as categorias listadas
- Para cotações, extraia TODOS os parâmetros possíveis
- Seja conservador na classificação (prefira fora_de_escopo se não tiver certeza)

Responda em JSON com: intent, confidence (0-1), parameters
`;
```

---

## Wooba Integration Service

### **Responsabilidades**
- Comunicação exclusiva com API da Wooba
- Formatação de requests/responses
- Cache de cotações recentes
- Rate limiting para API externa
- Retry logic e fallbacks

### **Tecnologias**
- Node.js + Express + TypeScript
- Axios para HTTP requests
- MongoDB para cache de cotações
- Bull Queue para processamento assíncrono

### **Estrutura de Diretórios**
```
wooba-integration-service/
├── src/
│   ├── controllers/
│   │   └── WoobaController.ts
│   ├── services/
│   │   ├── WoobaApiService.ts
│   │   ├── QuoteFormatter.ts
│   │   └── CacheService.ts
│   ├── models/
│   │   ├── Quote.ts
│   │   └── WoobaRequest.ts
│   ├── queues/
│   │   └── quotationQueue.ts
│   ├── utils/
│   │   ├── rateLimiter.ts
│   │   └── retry.ts
│   └── app.ts
├── tests/
├── Dockerfile
└── package.json
```

### **APIs Principais**

#### REST Endpoints
- `POST /api/wooba/quotes/flights` - Cotação de voos
- `POST /api/wooba/quotes/hotels` - Cotação de hotéis
- `POST /api/wooba/quotes/cars` - Cotação de veículos
- `GET /api/wooba/quotes/:id` - Busca cotação específica
- `GET /api/wooba/status` - Status da integração

### **Models**
```typescript
interface WoobaQuoteRequest {
  type: 'flight' | 'hotel' | 'car';
  parameters: {
    origem?: string;
    destino?: string;
    dataIda: string;
    dataVolta?: string;
    passageiros: number;
    tipoTarifa: 'net' | 'comissionada';
    cliente?: string;
  };
  sessionId: string;
  userId: string;
}

interface WoobaQuoteResponse {
  id: string;
  status: 'success' | 'error' | 'no_results';
  quotes: Quote[];
  metadata: {
    searchTime: number;
    totalResults: number;
    currency: string;
  };
  cached: boolean;
}

interface Quote {
  id: string;
  type: 'flight' | 'hotel' | 'car';
  provider: string;
  price: number;
  currency: string;
  details: FlightDetails | HotelDetails | CarDetails;
  bookingInfo: {
    deadline: string;
    restrictions: string[];
  };
}
```

---

## Context Service

### **Responsabilidades**
- Gerenciamento de estado das conversas
- Armazenamento de parâmetros ativos
- Histórico de cotações por sessão
- Controle de fluxo conversacional

### **Tecnologias**
- Node.js + Express + TypeScript
- Redis para dados de sessão
- MongoDB para histórico persistente

### **Estrutura de Diretórios**
```
context-service/
├── src/
│   ├── controllers/
│   │   └── ContextController.ts
│   ├── services/
│   │   ├── SessionManager.ts
│   │   └── StateManager.ts
│   ├── models/
│   │   ├── ConversationContext.ts
│   │   └── SessionState.ts
│   └── app.ts
├── tests/
├── Dockerfile
└── package.json
```

### **APIs Principais**

#### REST Endpoints
- `GET /api/context/sessions/:id` - Estado da sessão
- `PUT /api/context/sessions/:id` - Atualiza contexto
- `POST /api/context/sessions/:id/parameters` - Salva parâmetros
- `GET /api/context/sessions/:id/history` - Histórico de contexto

### **Models**
```typescript
interface ConversationContext {
  sessionId: string;
  userId: string;
  currentIntent?: IntentType;
  activeParameters: ExtractedParameters;
  lastQuotes: Quote[];
  conversationFlow: FlowStep[];
  createdAt: Date;
  updatedAt: Date;
}

interface FlowStep {
  step: number;
  intent: IntentType;
  parameters: ExtractedParameters;
  result?: any;
  timestamp: Date;
}
```

---

## API Gateway

### **Responsabilidades**
- Roteamento de requests
- Autenticação e autorização
- Rate limiting global
- Load balancing
- SSL termination

### **Configuração NGINX**
```nginx
upstream chat-service {
    server chat-service:3001;
}

upstream classifier-service {
    server classifier-service:3002;
}

upstream wooba-service {
    server wooba-integration-service:3003;
}

upstream context-service {
    server context-service:3004;
}

server {
    listen 443 ssl;
    server_name api.dynamic-ops.com;

    location /api/chat {
        proxy_pass http://chat-service;
    }

    location /api/classify {
        proxy_pass http://classifier-service;
    }

    location /api/wooba {
        proxy_pass http://wooba-service;
    }

    location /api/context {
        proxy_pass http://context-service;
    }
}
```

---

## Comunicação Entre Serviços

### **Padrões de Comunicação**

1. **Síncrona (HTTP/REST)**
   - Chat → Classifier
   - Chat → Context
   - Classifier → Context

2. **Assíncrona (Message Queue)**
   - Wooba → Context (após cotação)
   - Context → Chat (notificações)

3. **Event-Driven**
   - Eventos de negócio via Redis Pub/Sub
   - Logs distribuídos via ELK Stack

### **Service Discovery**
- Kubernetes DNS interno
- Health checks em `/health`
- Circuit breaker pattern
- Timeout configurável (5s padrão)

### **Error Handling**
- Retry automático com exponential backoff
- Fallback para cached data
- Graceful degradation
- Error tracking via Sentry

---

**Próximo**: [Design do Banco de Dados](./03-database-design.md)