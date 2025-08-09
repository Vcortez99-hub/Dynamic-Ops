# Arquitetura - Design do Banco de Dados

## 📋 Índice
- [Estratégia de Dados](#estratégia-de-dados)
- [MongoDB - Documentos](#mongodb---documentos)
- [Redis - Cache e Sessões](#redis---cache-e-sessões)
- [Índices e Performance](#índices-e-performance)
- [Backup e Disaster Recovery](#backup-e-disaster-recovery)
- [Data Retention Policy](#data-retention-policy)

## Estratégia de Dados

### **Princípios**
- **Database per Service**: Cada microserviço possui seu próprio banco
- **Eventual Consistency**: Aceita-se latência entre serviços
- **CQRS Pattern**: Separação entre leitura e escrita quando necessário
- **Event Sourcing**: Para auditoria de operações críticas

### **Distribuição por Serviço**

```
┌─────────────────┬─────────────────┬─────────────────┐
│   Chat Service  │Classifier Service│  Wooba Service  │
├─────────────────┼─────────────────┼─────────────────┤
│ MongoDB         │ Redis Cache     │ MongoDB         │
│ - messages      │ - classifications│ - quotes        │
│ - sessions      │ - parameters    │ - requests      │
│ - users         │                 │ - cache         │
└─────────────────┴─────────────────┴─────────────────┘
                            │
                    ┌───────▼────────┐
                    │ Context Service │
                    ├─────────────────┤
                    │ Redis + MongoDB │
                    │ - session_state │
                    │ - conversation  │
                    │ - flow_history  │
                    └─────────────────┘
```

---

## MongoDB - Documentos

### **Chat Service Database**

#### **Collection: users**
```javascript
{
  _id: ObjectId,
  email: String,              // "operador@dynamic.com"
  name: String,               // "João Silva"  
  role: String,               // "operator" | "admin" | "manager"
  department: String,         // "operacoes" | "vendas"
  active: Boolean,            // true
  permissions: [String],      // ["cotacoes", "relatorios"]
  createdAt: Date,
  updatedAt: Date,
  
  // Índices
  // { email: 1 } - unique
  // { role: 1, active: 1 }
}
```

#### **Collection: sessions**
```javascript
{
  _id: ObjectId,
  sessionId: String,          // UUID gerado
  userId: ObjectId,           // ref users
  status: String,             // "active" | "inactive" | "archived"
  totalMessages: Number,      // 23
  lastActivity: Date,
  metadata: {
    userAgent: String,
    ipAddress: String,
    deviceType: String        // "desktop" | "mobile"
  },
  createdAt: Date,
  
  // Índices
  // { sessionId: 1 } - unique
  // { userId: 1, status: 1 }
  // { lastActivity: 1 } - TTL index (30 dias)
}
```

#### **Collection: messages**
```javascript
{
  _id: ObjectId,
  messageId: String,          // UUID
  sessionId: String,          // ref sessions.sessionId
  userId: ObjectId,           // ref users._id
  content: String,            // Conteúdo da mensagem
  type: String,               // "user" | "assistant" | "system"
  intent: String,             // "cotacao_viagem" | "refinamento"
  
  // Dados de processamento
  processingTime: Number,     // ms
  source: String,             // "wooba" | "openai" | "system"
  
  // Metadados
  metadata: {
    parameters: Object,       // Parâmetros extraídos
    quotesCount: Number,      // Quantidade de cotações retornadas
    cached: Boolean,          // Se veio do cache
    errors: [String]          // Erros durante processamento
  },
  
  timestamp: Date,
  
  // Índices
  // { sessionId: 1, timestamp: 1 }
  // { userId: 1, timestamp: -1 }
  // { intent: 1, timestamp: -1 }
  // { timestamp: 1 } - TTL index (90 dias)
}
```

### **Wooba Integration Service Database**

#### **Collection: quotes**
```javascript
{
  _id: ObjectId,
  quoteId: String,            // UUID
  sessionId: String,          // Origem da cotação
  userId: ObjectId,
  requestId: String,          // ID da requisição original
  
  // Dados da cotação
  type: String,               // "flight" | "hotel" | "car"
  status: String,             // "success" | "error" | "processing"
  
  // Parâmetros da busca
  searchParameters: {
    origem: String,
    destino: String,
    dataIda: Date,
    dataVolta: Date,
    passageiros: Number,
    tipoTarifa: String,       // "net" | "comissionada"
    cliente: String
  },
  
  // Resultados
  results: [{
    provider: String,         // "Gol" | "Latam" | "Azul"
    price: Number,
    currency: String,         // "BRL"
    details: Object,          // Detalhes específicos por tipo
    availability: {
      seats: Number,
      deadline: Date,
      restrictions: [String]
    }
  }],
  
  // Performance
  searchTime: Number,         // ms
  totalResults: Number,
  cached: Boolean,
  cacheExpiry: Date,
  
  createdAt: Date,
  updatedAt: Date,
  
  // Índices
  // { quoteId: 1 } - unique
  // { sessionId: 1, createdAt: -1 }
  // { searchParameters.origem: 1, searchParameters.destino: 1 }
  // { cached: 1, cacheExpiry: 1 }
  // { createdAt: 1 } - TTL index (7 dias)
}
```

#### **Collection: wooba_requests**
```javascript
{
  _id: ObjectId,
  requestId: String,          // UUID
  endpoint: String,           // URL da API Wooba chamada
  method: String,             // "POST" | "GET"
  
  // Request data
  requestBody: Object,
  headers: Object,
  
  // Response data
  responseStatus: Number,     // HTTP status
  responseBody: Object,
  responseTime: Number,       // ms
  
  // Error handling
  success: Boolean,
  errors: [String],
  retryCount: Number,
  
  timestamp: Date,
  
  // Índices
  // { requestId: 1 } - unique
  // { timestamp: -1 }
  // { success: 1, timestamp: -1 }
  // { timestamp: 1 } - TTL index (30 dias)
}
```

### **Context Service Database**

#### **Collection: conversation_contexts**
```javascript
{
  _id: ObjectId,
  sessionId: String,          // ref sessions.sessionId
  userId: ObjectId,
  
  // Estado atual
  currentIntent: String,      // Última intenção detectada
  activeParameters: {
    origem: String,
    destino: String,
    dataIda: Date,
    dataVolta: Date,
    passageiros: Number,
    tipoTarifa: String,
    cliente: String,
    preferencias: [String]
  },
  
  // Histórico de cotações
  quotesHistory: [{
    quoteId: String,          // ref quotes.quoteId
    timestamp: Date,
    parameters: Object,
    resultCount: Number
  }],
  
  // Fluxo da conversa
  conversationFlow: [{
    step: Number,
    intent: String,
    parameters: Object,
    result: Object,
    timestamp: Date
  }],
  
  // Estado da sessão
  status: String,             // "active" | "waiting" | "completed"
  lastActivity: Date,
  
  createdAt: Date,
  updatedAt: Date,
  
  // Índices
  // { sessionId: 1 } - unique
  // { userId: 1, lastActivity: -1 }
  // { status: 1, lastActivity: -1 }
  // { lastActivity: 1 } - TTL index (7 dias)
}
```

---

## Redis - Cache e Sessões

### **Estrutura de Chaves**

#### **Sessões Ativas**
```redis
# Key: session:{sessionId}
# TTL: 24 horas
{
  "userId": "645f1234567890abcdef1234",
  "status": "active",
  "lastActivity": "2025-08-09T10:30:00Z",
  "metadata": {
    "userAgent": "Mozilla/5.0...",
    "ipAddress": "192.168.1.100"
  }
}
```

#### **Cache de Classificações**
```redis
# Key: classification:{hash_of_message}
# TTL: 1 hora
{
  "intent": "cotacao_viagem",
  "confidence": 0.95,
  "parameters": {
    "origem": "São Paulo",
    "destino": "Rio de Janeiro",
    "dataIda": "2025-08-15"
  },
  "timestamp": "2025-08-09T10:30:00Z"
}
```

#### **Cache de Cotações**
```redis
# Key: quote:{hash_of_parameters}
# TTL: 5 minutos (cotações)
{
  "results": [...],
  "totalResults": 45,
  "searchTime": 2340,
  "timestamp": "2025-08-09T10:25:00Z"
}
```

#### **Rate Limiting**
```redis
# Key: rate_limit:user:{userId}:{endpoint}
# TTL: 1 minuto
{
  "count": 5,
  "resetTime": "2025-08-09T10:31:00Z"
}

# Key: rate_limit:wooba:{endpoint}
# TTL: 1 minuto  
{
  "count": 20,
  "resetTime": "2025-08-09T10:31:00Z"
}
```

### **Pub/Sub Channels**

```redis
# Canal: events:chat
# Mensagens em tempo real entre serviços
{
  "type": "message_received",
  "sessionId": "uuid",
  "userId": "objectid",
  "timestamp": "2025-08-09T10:30:00Z"
}

# Canal: events:quotes
# Notificações de cotações processadas
{
  "type": "quote_completed",
  "quoteId": "uuid",
  "sessionId": "uuid",
  "resultCount": 15,
  "timestamp": "2025-08-09T10:30:00Z"
}
```

---

## Índices e Performance

### **MongoDB Índices Críticos**

#### **Chat Service**
```javascript
// messages collection
db.messages.createIndex({ "sessionId": 1, "timestamp": 1 })
db.messages.createIndex({ "userId": 1, "timestamp": -1 })
db.messages.createIndex({ "intent": 1, "timestamp": -1 })
db.messages.createIndex({ "timestamp": 1 }, { expireAfterSeconds: 7776000 }) // 90 dias

// sessions collection
db.sessions.createIndex({ "sessionId": 1 }, { unique: true })
db.sessions.createIndex({ "userId": 1, "status": 1 })
db.sessions.createIndex({ "lastActivity": 1 }, { expireAfterSeconds: 2592000 }) // 30 dias
```

#### **Wooba Service**
```javascript
// quotes collection
db.quotes.createIndex({ "quoteId": 1 }, { unique: true })
db.quotes.createIndex({ "sessionId": 1, "createdAt": -1 })
db.quotes.createIndex({ "searchParameters.origem": 1, "searchParameters.destino": 1 })
db.quotes.createIndex({ "cached": 1, "cacheExpiry": 1 })
db.quotes.createIndex({ "createdAt": 1 }, { expireAfterSeconds: 604800 }) // 7 dias
```

### **Redis Performance**
- **Memoria**: 8GB mínimo (16GB recomendado)
- **Persistência**: RDB + AOF habilitados
- **Clustering**: 3 nós em produção
- **Eviction Policy**: `allkeys-lru`

### **Monitoramento de Performance**
```javascript
// Queries lentas - MongoDB
db.setProfilingLevel(2, { slowms: 100 })

// Métricas importantes
- Query execution time < 100ms (95th percentile)  
- Index usage > 95%
- Cache hit ratio > 80% (Redis)
- Connection pool utilization < 70%
```

---

## Backup e Disaster Recovery

### **MongoDB Backup Strategy**
```bash
# Backup completo diário (3:00 AM)
mongodump --uri="mongodb+srv://cluster.mongodb.net/dynamic-ops" \
          --out="/backups/$(date +%Y%m%d)" \
          --gzip

# Point-in-time recovery com Oplog
mongodump --uri="mongodb+srv://cluster.mongodb.net/" \
          --oplog \
          --out="/backups/oplog/$(date +%Y%m%d_%H%M%S)"
```

### **Redis Persistence**
```redis
# redis.conf
save 900 1      # Save if at least 1 key changed in 900 seconds
save 300 10     # Save if at least 10 keys changed in 300 seconds
save 60 10000   # Save if at least 10000 keys changed in 60 seconds

# AOF enabled
appendonly yes
appendfsync everysec
```

### **Recovery Procedures**
1. **RTO (Recovery Time Objective)**: 15 minutos
2. **RPO (Recovery Point Objective)**: 1 hora
3. **Automated failover** via MongoDB Atlas
4. **Cross-region replication** habilitada

---

## Data Retention Policy

### **Retenção por Collection**
| Collection | Período | Método |
|------------|---------|--------|
| messages | 90 dias | TTL Index |
| sessions | 30 dias | TTL Index |
| quotes | 7 dias | TTL Index |
| wooba_requests | 30 dias | TTL Index |
| conversation_contexts | 7 dias | TTL Index |
| users | Permanente | Manual cleanup |

### **Arquivamento**
```javascript
// Processo mensal de arquivamento
const archiveData = {
  source: "messages",
  destination: "messages_archive",
  criteria: { 
    timestamp: { $lt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) }
  }
}
```

### **LGPD Compliance**
- **Right to be forgotten**: Endpoint para remoção completa de dados
- **Data portability**: Export completo em JSON
- **Audit trail**: Log de todas as operações sensíveis
- **Encryption**: Dados sensíveis criptografados (AES-256)

---

**Próximo**: [Segurança e Autenticação](./04-security.md)