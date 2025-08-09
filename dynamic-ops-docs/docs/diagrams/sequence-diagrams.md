# Diagramas de Sequência

## 📋 Fluxos Principais do Sistema

Diagramas detalhados dos fluxos de dados e interações entre componentes do Dynamic Ops.

## 🔄 Fluxo Completo de Cotação

```mermaid
sequenceDiagram
    participant O as Operador
    participant FE as Frontend
    participant CS as Chat Service
    participant CLS as Classifier Service
    participant CTS as Context Service  
    participant WS as Wooba Service
    participant WOOBA as Wooba API
    participant OAI as OpenAI API
    participant DB as MongoDB
    participant CACHE as Redis
    
    Note over O, CACHE: Fluxo completo de cotação de viagem
    
    O->>FE: "Passagens para Rio dia 15/09"
    FE->>CS: WebSocket message
    
    Note over CS: Recebe mensagem
    CS->>DB: Salva mensagem
    CS->>CLS: POST /classify/intent
    
    Note over CLS: Classifica intenção
    CLS->>CACHE: Verifica cache classification
    alt Cache miss
        CLS->>OAI: Analyze message intent
        OAI-->>CLS: Intent + parameters
        CLS->>CACHE: Salva classification (1h TTL)
    end
    CLS-->>CS: { intent: "cotacao_viagem", parameters: {...} }
    
    Note over CS: Processa classificação
    CS->>CTS: PUT /context/sessions/{id}
    CTS->>CACHE: Atualiza contexto ativo
    CTS->>DB: Persiste contexto
    CTS-->>CS: Context updated
    
    Note over CS: Solicita cotação
    CS->>WS: POST /quotes/flights
    
    Note over WS: Processa cotação
    WS->>CACHE: Verifica cache quote
    alt Cache miss
        WS->>WOOBA: API request flights
        WOOBA-->>WS: Flight quotes
        WS->>DB: Salva quotes
        WS->>CACHE: Cache quotes (5min TTL)
    end
    WS-->>CS: Formatted quotes
    
    Note over CS: Envia resposta
    CS->>DB: Salva resposta
    CS->>FE: WebSocket response
    FE->>O: Exibe cotações formatadas
    
    Note over O, CACHE: Tempo total: ~2-3 segundos
```

## 🔍 Fluxo de Refinamento

```mermaid
sequenceDiagram
    participant O as Operador
    participant FE as Frontend
    participant CS as Chat Service
    participant CLS as Classifier Service
    participant CTS as Context Service
    participant WS as Wooba Service
    participant CACHE as Redis
    
    Note over O, CACHE: Refinamento de cotação existente
    
    O->>FE: "Ordenar por menor preço"
    FE->>CS: WebSocket message
    
    CS->>CLS: POST /classify/intent
    CLS->>CACHE: Verifica cache
    CLS-->>CS: { intent: "refinamento", parameters: { ordenacao: "preco_crescente" } }
    
    CS->>CTS: GET /context/sessions/{id}
    CTS->>CACHE: Busca contexto ativo
    CTS-->>CS: Current context + parameters
    
    Note over CS: Merge parameters
    CS->>CTS: POST /sessions/{id}/parameters  
    CTS->>CACHE: Atualiza parâmetros
    
    CS->>WS: POST /quotes/flights (with new filters)
    WS->>CACHE: Busca quotes cached
    alt Cache hit
        WS-->>CS: Reordered cached quotes
    else Cache miss  
        WS->>WS: Apply filters to existing data
        WS-->>CS: Filtered quotes
    end
    
    CS->>FE: WebSocket response
    FE->>O: Exibe cotações reordenadas
    
    Note over O, CACHE: Tempo refinamento: ~500ms
```

## 🔐 Fluxo de Autenticação

```mermaid
sequenceDiagram
    participant O as Operador
    participant FE as Frontend
    participant GW as API Gateway
    participant AUTH as Auth Service
    participant DB as MongoDB
    participant CACHE as Redis
    
    Note over O, CACHE: Login e autenticação
    
    O->>FE: Email + Password
    FE->>GW: POST /api/auth/login
    GW->>AUTH: Forward request
    
    AUTH->>DB: Verifica credenciais
    DB-->>AUTH: User data
    
    alt Credenciais válidas
        AUTH->>AUTH: Generate JWT tokens
        AUTH->>CACHE: Salva refresh token (7d TTL)
        AUTH->>DB: Log login event
        AUTH-->>GW: { accessToken, refreshToken, user }
        GW-->>FE: Auth response
        FE->>FE: Store tokens
        FE->>O: Redirect to chat
    else Credenciais inválidas
        AUTH-->>GW: 401 Unauthorized
        GW-->>FE: Error response
        FE->>O: Show error message
    end
```

## 📱 Fluxo WebSocket Connection

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant GW as API Gateway
    participant CS as Chat Service
    participant CACHE as Redis
    participant DB as MongoDB
    
    Note over FE, DB: Estabelecimento de conexão WebSocket
    
    FE->>GW: WebSocket handshake + JWT
    GW->>CS: Forward connection
    
    CS->>CS: Validate JWT token
    alt Token válido
        CS->>CACHE: Verifica token revogado
        alt Token not revoked
            CS->>CACHE: Cria sessão ativa
            CS->>DB: Cria/atualiza session record
            CS-->>FE: Connection established
            
            Note over FE, CS: Heartbeat loop
            loop Every 30 seconds
                CS->>FE: Ping
                FE-->>CS: Pong
            end
            
            Note over FE, CS: Message handling
            FE->>CS: Chat message
            CS->>CS: Process message
            CS-->>FE: Response message
            
        else Token revoked
            CS-->>FE: 401 Unauthorized (close connection)
        end
    else Token inválido
        CS-->>FE: 401 Unauthorized (close connection)
    end
    
    Note over FE, DB: Cleanup on disconnect
    FE->>CS: Disconnect
    CS->>CACHE: Remove sessão ativa
    CS->>DB: Update last_activity
```

## 🔄 Fluxo de Cache Strategy

```mermaid
sequenceDiagram
    participant APP as Application
    participant L1 as L1 Cache (Memory)
    participant L2 as L2 Cache (Redis)
    participant DB as Database
    
    Note over APP, DB: Multi-layer cache strategy
    
    APP->>L1: Get data
    alt L1 hit
        L1-->>APP: Cached data
    else L1 miss
        APP->>L2: Get data
        alt L2 hit
            L2-->>APP: Cached data
            APP->>L1: Store in L1 (5min TTL)
        else L2 miss
            APP->>DB: Query data
            DB-->>APP: Fresh data
            APP->>L2: Store in L2 (1h TTL)
            APP->>L1: Store in L1 (5min TTL)
        end
    end
    
    Note over APP, DB: Cache invalidation
    APP->>APP: Data updated
    APP->>L1: Invalidate key
    APP->>L2: Invalidate key
    APP->>DB: Update data
```

## 🚨 Fluxo de Error Handling

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant CS as Chat Service
    participant WS as Wooba Service
    participant WOOBA as Wooba API
    participant CACHE as Redis
    
    Note over FE, CACHE: Error handling e retry logic
    
    FE->>CS: Request quote
    CS->>WS: POST /quotes/flights
    
    WS->>WOOBA: API request
    WOOBA-->>WS: 500 Internal Error
    
    Note over WS: Retry logic
    WS->>WS: Wait exponential backoff (1s)
    WS->>WOOBA: Retry request
    WOOBA-->>WS: 429 Rate Limited
    
    WS->>WS: Wait exponential backoff (2s)
    WS->>WOOBA: Retry request  
    WOOBA-->>WS: Timeout
    
    Note over WS: Max retries exceeded
    WS->>CACHE: Check cached quotes
    alt Cache available
        WS->>CACHE: Get cached data
        CACHE-->>WS: Cached quotes (stale)
        WS-->>CS: Cached quotes + warning
        CS-->>FE: Response with warning
        FE->>FE: Show cached data + "Data may be outdated"
    else No cache available
        WS-->>CS: 503 Service Unavailable
        CS-->>FE: Error response
        FE->>FE: Show friendly error message
        FE->>FE: Suggest alternatives
    end
```

## 📊 Fluxo de Monitoring

```mermaid
sequenceDiagram
    participant APP as Application
    participant PROM as Prometheus
    participant GRAF as Grafana
    participant AM as Alert Manager
    participant SLACK as Slack
    
    Note over APP, SLACK: Monitoring e alerting
    
    loop Every 15 seconds
        APP->>PROM: Send metrics
        Note over APP: CPU, Memory, Response time, Error rate
    end
    
    PROM->>GRAF: Query metrics
    GRAF->>GRAF: Update dashboards
    
    PROM->>PROM: Evaluate alert rules
    alt Alert triggered
        PROM->>AM: Fire alert
        AM->>AM: Check alert grouping
        AM->>SLACK: Send notification
        
        Note over SLACK: "🚨 High error rate detected<br/>Service: wooba-integration<br/>Error rate: 15%"
        
        alt Alert resolved
            PROM->>AM: Alert resolved
            AM->>SLACK: Send resolution
        end
    end
```

## 🔄 Fluxo de Deployment

```mermaid
sequenceDiagram
    participant DEV as Developer
    participant GH as GitHub
    participant GA as GitHub Actions
    participant REG as Docker Registry
    participant K8S as Kubernetes
    participant HELM as Helm
    participant APP as Application
    
    Note over DEV, APP: CI/CD Pipeline
    
    DEV->>GH: git push
    GH->>GA: Trigger workflow
    
    GA->>GA: Run tests
    alt Tests pass
        GA->>GA: Build Docker image
        GA->>REG: Push image
        
        alt Main branch
            GA->>K8S: Connect to cluster
            GA->>HELM: helm upgrade production
            HELM->>K8S: Deploy new version
            
            K8S->>K8S: Rolling update
            K8S->>APP: Health checks
            alt Health checks pass
                K8S->>K8S: Complete deployment
                GA->>SLACK: Deployment success
            else Health checks fail
                K8S->>K8S: Rollback deployment
                GA->>SLACK: Deployment failed + rollback
            end
        else Development branch
            GA->>K8S: Deploy to staging
        end
    else Tests fail
        GA->>SLACK: Build failed notification
    end
```

## 🔍 Fluxo de Context Management

```mermaid
sequenceDiagram
    participant CS as Chat Service
    participant CTS as Context Service
    participant CACHE as Redis
    participant DB as MongoDB
    
    Note over CS, DB: Gerenciamento de contexto conversacional
    
    CS->>CTS: GET /context/sessions/{id}
    CTS->>CACHE: Check active context
    alt Cache hit
        CACHE-->>CTS: Active context
    else Cache miss
        CTS->>DB: Load context from DB
        DB-->>CTS: Context data
        CTS->>CACHE: Cache context (24h TTL)
    end
    CTS-->>CS: Current context
    
    Note over CS: Process new message
    CS->>CTS: PUT /context/sessions/{id}
    CTS->>CACHE: Update cached context
    CTS->>DB: Persist context update
    
    Note over CTS: Context cleanup
    CTS->>CACHE: Check inactive sessions
    CTS->>CACHE: Remove expired contexts
    CTS->>DB: Archive old contexts
```

---

**Próximo**: [Database ERD](./database-erd.md)