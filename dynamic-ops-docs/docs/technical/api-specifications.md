# API Specifications

## 📋 Visão Geral

Especificações detalhadas das APIs REST de todos os microserviços do Dynamic Ops.

### **Base URLs**
- **Development**: `http://localhost`
- **Staging**: `https://staging-api.dynamic-ops.com`
- **Production**: `https://api.dynamic-ops.com`

### **Autenticação**
Todas as APIs usam **JWT Bearer Token**:
```
Authorization: Bearer <jwt-token>
```

### **Rate Limiting**
- **Global**: 1000 req/15min por IP
- **User**: 100 req/min por usuário
- **Quotes**: 20 req/min para cotações

## 🔌 Chat Service API

### **Base Path**: `/api/chat`

#### **WebSocket Connection**
```javascript
// Connection
const socket = io('ws://localhost:3001', {
  auth: {
    token: 'jwt-token-here'
  }
});

// Events
socket.emit('message', {
  content: 'Pesquisar passagens para Rio de Janeiro',
  sessionId: 'uuid'
});

socket.on('message', (response) => {
  console.log(response);
});
```

#### **REST Endpoints**

##### `POST /api/chat/sessions`
Criar nova sessão de chat.

**Request:**
```json
{
  "metadata": {
    "userAgent": "Mozilla/5.0...",
    "deviceType": "desktop"
  }
}
```

**Response:**
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "active",
  "createdAt": "2025-08-09T10:30:00.000Z"
}
```

##### `GET /api/chat/sessions`
Listar sessões do usuário.

**Response:**
```json
{
  "sessions": [
    {
      "sessionId": "550e8400-e29b-41d4-a716-446655440000",
      "status": "active",
      "lastActivity": "2025-08-09T10:30:00.000Z",
      "totalMessages": 15
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5
  }
}
```

##### `GET /api/chat/sessions/:sessionId/messages`
Histórico de mensagens da sessão.

**Response:**
```json
{
  "messages": [
    {
      "messageId": "msg-123",
      "content": "Pesquisar voos para SP",
      "type": "user",
      "timestamp": "2025-08-09T10:30:00.000Z"
    },
    {
      "messageId": "msg-124", 
      "content": "Encontrei 15 opções de voo...",
      "type": "assistant",
      "timestamp": "2025-08-09T10:30:02.000Z",
      "metadata": {
        "intent": "cotacao_viagem",
        "quotesCount": 15
      }
    }
  ]
}
```

---

## 🧠 Classifier Service API

### **Base Path**: `/api/classify`

#### **POST /api/classify/intent**
Classificar intenção da mensagem.

**Request:**
```json
{
  "message": "Preciso de passagens para o Rio dia 15/09",
  "context": {
    "previousIntent": "cotacao_viagem",
    "activeParameters": {
      "destino": "Rio de Janeiro"
    }
  },
  "userId": "user-123"
}
```

**Response:**
```json
{
  "intent": "cotacao_viagem",
  "confidence": 0.95,
  "parameters": {
    "destino": "Rio de Janeiro",
    "dataIda": "2025-09-15",
    "tipoViagem": "ida"
  },
  "needsRefinement": false,
  "processingTime": 245
}
```

#### **POST /api/classify/parameters**
Extrair parâmetros específicos.

**Request:**
```json
{
  "message": "Ordenar por menor preço, só voos da manhã",
  "intent": "refinamento",
  "currentParameters": {
    "origem": "São Paulo",
    "destino": "Rio de Janeiro"
  }
}
```

**Response:**
```json
{
  "extractedParameters": {
    "ordenacao": "preco_crescente",
    "horario": "manha"
  },
  "mergedParameters": {
    "origem": "São Paulo", 
    "destino": "Rio de Janeiro",
    "ordenacao": "preco_crescente",
    "horario": "manha"
  }
}
```

---

## ✈️ Wooba Integration API

### **Base Path**: `/api/wooba`

#### **POST /api/wooba/quotes/flights**
Cotação de voos.

**Request:**
```json
{
  "origem": "São Paulo",
  "destino": "Rio de Janeiro", 
  "dataIda": "2025-09-15",
  "dataVolta": "2025-09-20",
  "passageiros": 1,
  "tipoTarifa": "net",
  "cliente": "Empresa ABC",
  "sessionId": "session-123"
}
```

**Response:**
```json
{
  "quoteId": "quote-456",
  "status": "success",
  "quotes": [
    {
      "id": "flight-1",
      "provider": "Gol",
      "price": 450.00,
      "currency": "BRL",
      "details": {
        "departure": {
          "airport": "GRU",
          "time": "08:00",
          "date": "2025-09-15"
        },
        "arrival": {
          "airport": "GIG", 
          "time": "09:30",
          "date": "2025-09-15"
        },
        "duration": "1h30m",
        "stops": 0
      },
      "bookingInfo": {
        "deadline": "2025-09-14T23:59:59.000Z",
        "restrictions": ["Não reembolsável"]
      }
    }
  ],
  "metadata": {
    "searchTime": 2340,
    "totalResults": 15,
    "currency": "BRL",
    "cached": false
  }
}
```

#### **POST /api/wooba/quotes/hotels**
Cotação de hotéis.

**Request:**
```json
{
  "destino": "Rio de Janeiro",
  "checkin": "2025-09-15",
  "checkout": "2025-09-20", 
  "quartos": 1,
  "hospedes": 2,
  "categoria": "4-estrelas",
  "tipoTarifa": "comissionada"
}
```

#### **GET /api/wooba/quotes/:quoteId**
Buscar cotação específica.

**Response:**
```json
{
  "quote": { /* dados da cotação */ },
  "createdAt": "2025-08-09T10:30:00.000Z",
  "expiresAt": "2025-08-09T10:35:00.000Z"
}
```

---

## 🧠 Context Service API

### **Base Path**: `/api/context`

#### **GET /api/context/sessions/:sessionId**
Estado atual da sessão.

**Response:**
```json
{
  "sessionId": "session-123",
  "currentIntent": "cotacao_viagem", 
  "activeParameters": {
    "origem": "São Paulo",
    "destino": "Rio de Janeiro",
    "dataIda": "2025-09-15",
    "passageiros": 1
  },
  "quotesHistory": [
    {
      "quoteId": "quote-456",
      "timestamp": "2025-08-09T10:30:00.000Z",
      "resultCount": 15
    }
  ],
  "conversationFlow": [
    {
      "step": 1,
      "intent": "cotacao_viagem",
      "parameters": { "destino": "Rio de Janeiro" },
      "timestamp": "2025-08-09T10:29:00.000Z"
    }
  ]
}
```

#### **PUT /api/context/sessions/:sessionId**
Atualizar contexto da sessão.

**Request:**
```json
{
  "currentIntent": "refinamento",
  "activeParameters": {
    "origem": "São Paulo",
    "destino": "Rio de Janeiro", 
    "ordenacao": "preco_crescente"
  }
}
```

#### **POST /api/context/sessions/:sessionId/parameters**
Adicionar parâmetros ao contexto.

**Request:**
```json
{
  "parameters": {
    "tipoTarifa": "net",
    "companhia": "Gol"
  },
  "merge": true
}
```

---

## 🔒 Authentication Endpoints

### **POST /api/auth/login**
Login do usuário.

**Request:**
```json
{
  "email": "operador@dynamic.com",
  "password": "senha123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "550e8400-e29b-41d4-a716...",
  "user": {
    "id": "user-123",
    "name": "João Silva",
    "email": "operador@dynamic.com", 
    "role": "operator",
    "permissions": ["chat:read", "chat:write", "quotes:read"]
  },
  "expiresIn": 900
}
```

### **POST /api/auth/refresh**
Renovar token.

**Request:**
```json
{
  "refreshToken": "550e8400-e29b-41d4-a716..."
}
```

---

## 📊 Error Handling

### **Error Response Format**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  },
  "timestamp": "2025-08-09T10:30:00.000Z",
  "requestId": "req-123"
}
```

### **HTTP Status Codes**
- **200 OK** - Sucesso
- **201 Created** - Recurso criado
- **400 Bad Request** - Erro na requisição
- **401 Unauthorized** - Não autenticado  
- **403 Forbidden** - Sem permissão
- **404 Not Found** - Recurso não encontrado
- **429 Too Many Requests** - Rate limit
- **500 Internal Server Error** - Erro interno

### **Error Codes**
- `VALIDATION_ERROR` - Erro de validação
- `AUTHENTICATION_FAILED` - Falha na autenticação
- `AUTHORIZATION_FAILED` - Sem permissão
- `RESOURCE_NOT_FOUND` - Recurso não encontrado
- `RATE_LIMIT_EXCEEDED` - Limite de requests
- `EXTERNAL_API_ERROR` - Erro na API externa
- `INTERNAL_ERROR` - Erro interno

---

**Próximo**: [Deployment Guide](./deployment.md)