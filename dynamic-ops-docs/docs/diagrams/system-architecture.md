# Diagramas - Arquitetura do Sistema

## 📋 Visão Geral

Diagramas detalhados da arquitetura do sistema Dynamic Ops, incluindo fluxos de dados, componentes e interações entre serviços.

## 🏗️ Arquitetura de Alto Nível

```mermaid
graph TB
    subgraph "Frontend Layer"
        FE[React.js App<br/>Socket.IO Client]
    end
    
    subgraph "API Gateway Layer" 
        GW[NGINX Gateway<br/>Load Balancer<br/>SSL Termination]
    end
    
    subgraph "Microservices Layer"
        CS[Chat Service<br/>Node.js + Socket.IO<br/>Port: 3001]
        CLS[Classifier Service<br/>Node.js + OpenAI<br/>Port: 3002]
        WS[Wooba Integration<br/>Node.js + HTTP Client<br/>Port: 3003]
        CTS[Context Service<br/>Node.js + State Mgmt<br/>Port: 3004]
    end
    
    subgraph "Data Layer"
        MDB[(MongoDB<br/>Documents & Collections)]
        RDS[(Redis<br/>Cache & Sessions)]
    end
    
    subgraph "External APIs"
        OAI[OpenAI GPT-4o<br/>Classification & NLP]
        WOOBA[Wooba API<br/>Travel Quotes]
    end
    
    FE -.->|HTTPS/WSS| GW
    GW --> CS
    GW --> CLS  
    GW --> WS
    GW --> CTS
    
    CS --> MDB
    CS --> RDS
    CS --> CLS
    CS --> CTS
    
    CLS --> RDS
    CLS --> OAI
    
    WS --> MDB
    WS --> RDS
    WS --> WOOBA
    
    CTS --> MDB
    CTS --> RDS
    
    style FE fill:#e1f5fe
    style GW fill:#f3e5f5
    style CS fill:#e8f5e8
    style CLS fill:#fff3e0
    style WS fill:#fce4ec
    style CTS fill:#e0f2f1
    style MDB fill:#ffebee
    style RDS fill:#f1f8e9
    style OAI fill:#e3f2fd
    style WOOBA fill:#fff8e1
```

## 🔄 Fluxo de Dados Principal

```mermaid
sequenceDiagram
    participant U as Operador
    participant FE as Frontend
    participant GW as API Gateway  
    participant CS as Chat Service
    participant CLS as Classifier Service
    participant CTS as Context Service
    participant WS as Wooba Service
    participant OAI as OpenAI API
    participant WOOBA as Wooba API
    
    U->>FE: Digite mensagem
    FE->>GW: WebSocket message
    GW->>CS: Route to Chat Service
    
    CS->>CLS: Classify intent
    CLS->>OAI: Analyze message
    OAI-->>CLS: Intent + parameters
    CLS-->>CS: Classification result
    
    CS->>CTS: Update context
    CTS-->>CS: Context updated
    
    alt Cotação de viagem
        CS->>WS: Request quote
        WS->>WOOBA: API call
        WOOBA-->>WS: Quote results
        WS-->>CS: Formatted quotes
    else Informação geral
        CS->>OAI: General query
        OAI-->>CS: Information response
    end
    
    CS->>GW: Response message
    GW->>FE: WebSocket response
    FE->>U: Display result
```

## 🛠️ Arquitetura de Microserviços

```mermaid
graph TD
    subgraph "Chat Service Domain"
        CS_API[REST API<br/>WebSocket Server]
        CS_MSG[Message Handler]
        CS_SESSION[Session Manager]
        CS_DB[(Messages DB<br/>Sessions DB)]
        CS_CACHE[(Session Cache)]
    end
    
    subgraph "Classifier Service Domain"
        CLS_API[REST API<br/>Classification Engine]
        CLS_NLP[NLP Processor]
        CLS_CACHE[(Classification Cache)]
        CLS_AI[OpenAI Integration]
    end
    
    subgraph "Wooba Integration Domain"  
        WS_API[REST API<br/>Quote Engine]
        WS_CLIENT[HTTP Client]
        WS_FORMATTER[Response Formatter]
        WS_DB[(Quotes DB<br/>Requests Log)]
        WS_CACHE[(Quote Cache)]
    end
    
    subgraph "Context Service Domain"
        CTS_API[REST API<br/>State Manager]
        CTS_STORE[Context Store]
        CTS_HISTORY[Conversation History]
        CTS_DB[(Context DB)]
        CTS_CACHE[(Active Sessions)]
    end
    
    CS_API --> CS_MSG
    CS_MSG --> CS_SESSION
    CS_SESSION --> CS_DB
    CS_SESSION --> CS_CACHE
    
    CLS_API --> CLS_NLP
    CLS_NLP --> CLS_AI
    CLS_NLP --> CLS_CACHE
    
    WS_API --> WS_CLIENT
    WS_CLIENT --> WS_FORMATTER
    WS_FORMATTER --> WS_DB
    WS_CLIENT --> WS_CACHE
    
    CTS_API --> CTS_STORE
    CTS_STORE --> CTS_HISTORY
    CTS_HISTORY --> CTS_DB
    CTS_STORE --> CTS_CACHE
    
    CS_MSG -.->|HTTP| CLS_API
    CS_MSG -.->|HTTP| CTS_API
    CS_MSG -.->|HTTP| WS_API
```

## 💾 Modelo de Dados

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string email UK
        string name
        string role
        string department
        boolean active
        array permissions
        date createdAt
        date updatedAt
    }
    
    SESSION {
        ObjectId _id PK
        string sessionId UK
        ObjectId userId FK
        string status
        number totalMessages
        date lastActivity
        object metadata
        date createdAt
    }
    
    MESSAGE {
        ObjectId _id PK
        string messageId UK
        string sessionId FK
        ObjectId userId FK
        string content
        string type
        string intent
        number processingTime
        string source
        object metadata
        date timestamp
    }
    
    QUOTE {
        ObjectId _id PK
        string quoteId UK
        string sessionId FK
        ObjectId userId FK
        string requestId
        string type
        string status
        object searchParameters
        array results
        number searchTime
        number totalResults
        boolean cached
        date cacheExpiry
        date createdAt
        date updatedAt
    }
    
    CONVERSATION_CONTEXT {
        ObjectId _id PK
        string sessionId UK
        ObjectId userId FK
        string currentIntent
        object activeParameters
        array quotesHistory
        array conversationFlow
        string status
        date lastActivity
        date createdAt
        date updatedAt
    }
    
    USER ||--o{ SESSION : owns
    USER ||--o{ MESSAGE : sends
    USER ||--o{ QUOTE : requests
    USER ||--o{ CONVERSATION_CONTEXT : has
    
    SESSION ||--o{ MESSAGE : contains
    SESSION ||--o{ QUOTE : generates
    SESSION ||--|| CONVERSATION_CONTEXT : has
```

## 🔌 Padrões de Comunicação

```mermaid
graph LR
    subgraph "Synchronous Communication"
        A[Service A] -->|HTTP/REST| B[Service B]
        B -->|Response| A
    end
    
    subgraph "Asynchronous Communication"
        C[Service C] -->|Publish| Q[Redis Queue]
        Q -->|Consume| D[Service D]
    end
    
    subgraph "Real-time Communication"
        E[Frontend] -.->|WebSocket| F[Chat Service]
        F -.->|Events| E
    end
    
    subgraph "Event-Driven Communication"
        G[Service G] -->|Event| BUS[Event Bus<br/>Redis Pub/Sub]
        BUS -->|Subscribe| H[Service H]
        BUS -->|Subscribe| I[Service I]
    end
```

## 🚦 Load Balancing Strategy

```mermaid
graph TD
    CLIENT[Client Requests]
    
    subgraph "Load Balancer Layer"
        LB[NGINX Load Balancer<br/>Round Robin + Health Checks]
    end
    
    subgraph "Service Instances"
        CS1[Chat Service<br/>Instance 1]
        CS2[Chat Service<br/>Instance 2] 
        CS3[Chat Service<br/>Instance 3]
        
        CLS1[Classifier Service<br/>Instance 1]
        CLS2[Classifier Service<br/>Instance 2]
        
        WS1[Wooba Service<br/>Instance 1]
        WS2[Wooba Service<br/>Instance 2]
    end
    
    CLIENT --> LB
    
    LB --> CS1
    LB --> CS2
    LB --> CS3
    
    LB --> CLS1
    LB --> CLS2
    
    LB --> WS1
    LB --> WS2
    
    style CLIENT fill:#e1f5fe
    style LB fill:#f3e5f5
    style CS1 fill:#e8f5e8
    style CS2 fill:#e8f5e8
    style CS3 fill:#e8f5e8
    style CLS1 fill:#fff3e0
    style CLS2 fill:#fff3e0
    style WS1 fill:#fce4ec
    style WS2 fill:#fce4ec
```

## 🔄 Cache Strategy

```mermaid
graph TB
    subgraph "Cache Layers"
        L1[L1 Cache<br/>Application Memory<br/>TTL: 5 minutes]
        L2[L2 Cache<br/>Redis Cluster<br/>TTL: 1 hour]
        L3[L3 Cache<br/>Database<br/>TTL: 24 hours]
    end
    
    subgraph "Cache Types"
        SESSION_CACHE[Session Cache<br/>Active user sessions<br/>TTL: 24h]
        CLASSIFICATION_CACHE[Classification Cache<br/>Message classifications<br/>TTL: 1h]
        QUOTE_CACHE[Quote Cache<br/>Travel quotes<br/>TTL: 5min]
        USER_CACHE[User Cache<br/>User profiles<br/>TTL: 6h]
    end
    
    APP[Application] --> L1
    L1 -->|Miss| L2
    L2 -->|Miss| L3
    L3 -->|Miss| DB[(Database)]
    
    L2 --> SESSION_CACHE
    L2 --> CLASSIFICATION_CACHE
    L2 --> QUOTE_CACHE
    L2 --> USER_CACHE
```

## 🛡️ Security Architecture

```mermaid
graph TD
    subgraph "External Layer"
        WAF[Web Application Firewall<br/>DDoS Protection]
        CDN[Content Delivery Network<br/>Static Assets]
    end
    
    subgraph "Gateway Layer"
        LB[Load Balancer<br/>SSL Termination<br/>Rate Limiting]
    end
    
    subgraph "Authentication Layer"
        AUTH[JWT Authentication<br/>Token Validation<br/>RBAC Authorization]
    end
    
    subgraph "Application Layer"
        SERVICES[Microservices<br/>Input Validation<br/>Business Logic]
    end
    
    subgraph "Data Layer"
        DB[Encrypted Database<br/>Access Control<br/>Audit Logs]
    end
    
    WAF --> CDN
    CDN --> LB
    LB --> AUTH
    AUTH --> SERVICES
    SERVICES --> DB
    
    style WAF fill:#ffcdd2
    style AUTH fill:#f8bbd9
    style SERVICES fill:#c8e6c9
    style DB fill:#dcedc8
```

## 📊 Monitoring Architecture

```mermaid
graph TB
    subgraph "Applications"
        APP1[Chat Service]
        APP2[Classifier Service] 
        APP3[Wooba Service]
        APP4[Context Service]
    end
    
    subgraph "Metrics Collection"
        PROM[Prometheus<br/>Time Series DB<br/>Metrics Storage]
    end
    
    subgraph "Log Aggregation"
        ELK[ELK Stack<br/>Elasticsearch<br/>Logstash<br/>Kibana]
    end
    
    subgraph "Visualization"
        GRAF[Grafana<br/>Dashboards<br/>Alerting]
    end
    
    subgraph "Alerting"
        AM[Alert Manager<br/>Notifications<br/>Escalation]
    end
    
    subgraph "Tracing"
        JAEGER[Jaeger<br/>Distributed Tracing<br/>Request Flow]
    end
    
    APP1 --> PROM
    APP2 --> PROM
    APP3 --> PROM 
    APP4 --> PROM
    
    APP1 --> ELK
    APP2 --> ELK
    APP3 --> ELK
    APP4 --> ELK
    
    APP1 --> JAEGER
    APP2 --> JAEGER
    APP3 --> JAEGER
    APP4 --> JAEGER
    
    PROM --> GRAF
    PROM --> AM
    ELK --> GRAF
```

## 🚀 Deployment Architecture

```mermaid
graph TB
    subgraph "CI/CD Pipeline"
        GH[GitHub Repository]
        GA[GitHub Actions<br/>Build & Test]
        REG[Container Registry<br/>Docker Images]
    end
    
    subgraph "Kubernetes Cluster"
        subgraph "Namespaces"
            DEV[Development<br/>Namespace]
            STG[Staging<br/>Namespace]  
            PROD[Production<br/>Namespace]
        end
        
        subgraph "Infrastructure"
            INGRESS[Ingress Controller<br/>NGINX]
            HPA[Horizontal Pod<br/>Autoscaler]
            PV[Persistent Volumes<br/>Database Storage]
        end
    end
    
    subgraph "External Services"
        MONGO[MongoDB Atlas<br/>Database]
        REDIS[Redis Cloud<br/>Cache]
        OPENAI[OpenAI API<br/>AI Service]
        WOOBA[Wooba API<br/>Travel Data]
    end
    
    GH --> GA
    GA --> REG
    REG --> DEV
    REG --> STG
    REG --> PROD
    
    INGRESS --> DEV
    INGRESS --> STG
    INGRESS --> PROD
    
    PROD --> MONGO
    PROD --> REDIS
    PROD --> OPENAI
    PROD --> WOOBA
```

---

**Próximo**: [Sequence Diagrams](./sequence-diagrams.md)