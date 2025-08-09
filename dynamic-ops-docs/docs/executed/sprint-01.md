# Sprint 1: Setup inicial e infraestrutura

**Duração**: 2 semanas  
**Objetivo**: Estabelecer a fundação técnica do projeto  
**Equipe**: Tech Lead + 1 Backend Dev + 1 DevOps

## 📋 Resumo Executivo

Esta sprint foca na criação da infraestrutura base e ambiente de desenvolvimento. Ao final, teremos todos os microserviços rodando localmente com Docker, pipeline de CI/CD configurado e documentação técnica inicial.

## 🎯 Objetivos da Sprint

### **Objetivos Principais**
1. ✅ Ambiente de desenvolvimento configurado e documentado
2. ✅ Estrutura de monorepo com 4 microserviços
3. ✅ Docker + Docker Compose funcionando
4. ✅ Bancos de dados MongoDB e Redis configurados
5. ✅ Pipeline CI/CD básico com GitHub Actions
6. ✅ Health checks em todos os serviços

### **Objetivos Secundários**
- Documentação de API inicial (OpenAPI)
- Estrutura de testes automatizados
- Configuração de linting/formatting
- Setup de monitoramento básico

## 📦 User Stories

### **US-001: Como desenvolvedor, quero um ambiente local funcional**
**Critérios de Aceite:**
- `docker-compose up` sobe todos os serviços
- Todos os serviços respondem em seus health checks
- Hot-reload funcionando para desenvolvimento
- Logs centralizados e estruturados

**Estimativa:** 3 pontos  
**Assignee:** DevOps Engineer

### **US-002: Como desenvolvedor, quero uma estrutura de código padronizada**
**Critérios de Aceite:**
- Estrutura de pastas consistente entre serviços
- ESLint + Prettier configurados
- TypeScript configurado com types compartilhados
- Scripts npm padronizados

**Estimativa:** 2 pontos  
**Assignee:** Tech Lead

### **US-003: Como PM, quero pipeline de CI/CD básico**
**Critérios de Aceite:**
- Testes executam automaticamente em PRs
- Build de Docker images automatizado
- Deploy automático para ambiente de desenvolvimento
- Notificações de build no Slack

**Estimativa:** 5 pontos  
**Assignee:** DevOps Engineer

### **US-004: Como desenvolvedor, quero APIs documentadas**
**Critérios de Aceite:**
- OpenAPI specs para cada serviço
- Swagger UI acessível localmente
- Exemplos de request/response
- Collection do Postman disponível

**Estimativa:** 2 pontos  
**Assignee:** Backend Developer

## 🏗️ Arquitetura de Desenvolvimento

### **Estrutura do Monorepo**
```
dynamic-ops/
├── services/
│   ├── chat-service/           # WebSocket + REST API
│   ├── classifier-service/     # IA + classificação
│   ├── wooba-integration/      # API Wooba
│   └── context-service/        # Estado das conversas
├── frontend/                   # React app
├── shared/                     # Tipos e utilitários compartilhados
├── infrastructure/             # Docker, K8s, etc.
├── docs/                      # Documentação
├── scripts/                   # Scripts de automação
├── docker-compose.yml
├── package.json               # Root package.json
└── README.md
```

### **Stack por Serviço**

#### **Chat Service**
```json
{
  "name": "chat-service",
  "port": 3001,
  "dependencies": [
    "express",
    "socket.io", 
    "mongoose",
    "redis",
    "jsonwebtoken"
  ],
  "database": "MongoDB",
  "cache": "Redis"
}
```

#### **Classifier Service**
```json
{
  "name": "classifier-service",
  "port": 3002,
  "dependencies": [
    "express",
    "openai",
    "redis",
    "joi"
  ],
  "database": null,
  "cache": "Redis"
}
```

#### **Wooba Integration Service**
```json
{
  "name": "wooba-integration",
  "port": 3003,
  "dependencies": [
    "express",
    "axios",
    "mongoose", 
    "bull"
  ],
  "database": "MongoDB",
  "cache": "Redis"
}
```

#### **Context Service**
```json
{
  "name": "context-service", 
  "port": 3004,
  "dependencies": [
    "express",
    "redis",
    "mongoose"
  ],
  "database": "MongoDB",
  "cache": "Redis"
}
```

## 🐳 Docker Configuration

### **docker-compose.yml**
```yaml
version: '3.8'

services:
  # Databases
  mongodb:
    image: mongo:7.0
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
      MONGO_INITDB_DATABASE: dynamic-ops
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
      - ./infrastructure/mongo/init.js:/docker-entrypoint-initdb.d/init.js
    
  redis:
    image: redis:7.2-alpine
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data

  # API Gateway
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./infrastructure/nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./infrastructure/nginx/ssl:/etc/ssl
    depends_on:
      - chat-service
      - classifier-service
      - wooba-integration
      - context-service

  # Microservices
  chat-service:
    build: 
      context: ./services/chat-service
      dockerfile: Dockerfile.dev
    environment:
      - NODE_ENV=development
      - MONGODB_URI=mongodb://admin:password@mongodb:27017/dynamic-ops
      - REDIS_URI=redis://redis:6379
      - JWT_SECRET=dev-secret-key
    ports:
      - "3001:3001"
    volumes:
      - ./services/chat-service:/app
      - /app/node_modules
    depends_on:
      - mongodb
      - redis

  classifier-service:
    build:
      context: ./services/classifier-service
      dockerfile: Dockerfile.dev
    environment:
      - NODE_ENV=development
      - REDIS_URI=redis://redis:6379
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    ports:
      - "3002:3002"
    volumes:
      - ./services/classifier-service:/app
      - /app/node_modules
    depends_on:
      - redis

  wooba-integration:
    build:
      context: ./services/wooba-integration
      dockerfile: Dockerfile.dev
    environment:
      - NODE_ENV=development
      - MONGODB_URI=mongodb://admin:password@mongodb:27017/dynamic-ops
      - REDIS_URI=redis://redis:6379
      - WOOBA_API_URL=${WOOBA_API_URL}
      - WOOBA_API_KEY=${WOOBA_API_KEY}
    ports:
      - "3003:3003"
    volumes:
      - ./services/wooba-integration:/app
      - /app/node_modules
    depends_on:
      - mongodb
      - redis

  context-service:
    build:
      context: ./services/context-service
      dockerfile: Dockerfile.dev
    environment:
      - NODE_ENV=development
      - MONGODB_URI=mongodb://admin:password@mongodb:27017/dynamic-ops
      - REDIS_URI=redis://redis:6379
    ports:
      - "3004:3004"
    volumes:
      - ./services/context-service:/app
      - /app/node_modules
    depends_on:
      - mongodb
      - redis

  # Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    environment:
      - REACT_APP_API_URL=http://localhost
    ports:
      - "3000:3000"
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  mongodb_data:
  redis_data:
```

### **Dockerfile Template (Services)**
```dockerfile
# Dockerfile.dev
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source
COPY . .

# Development with hot reload
CMD ["npm", "run", "dev"]
```

## ⚙️ CI/CD Pipeline

### **GitHub Actions Workflow**
```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  NODE_VERSION: '18'
  DOCKER_REGISTRY: ghcr.io/astracode/dynamic-ops

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: [chat-service, classifier-service, wooba-integration, context-service]
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        cache-dependency-path: services/${{ matrix.service }}/package-lock.json
    
    - name: Install dependencies
      run: |
        cd services/${{ matrix.service }}
        npm ci
    
    - name: Run linting
      run: |
        cd services/${{ matrix.service }}
        npm run lint
    
    - name: Run type checking
      run: |
        cd services/${{ matrix.service }}
        npm run type-check
    
    - name: Run tests
      run: |
        cd services/${{ matrix.service }}
        npm run test:coverage
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
      with:
        file: services/${{ matrix.service }}/coverage/lcov.info
        flags: ${{ matrix.service }}

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/develop'
    
    strategy:
      matrix:
        service: [chat-service, classifier-service, wooba-integration, context-service, frontend]
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Login to GitHub Container Registry
      uses: docker/login-action@v3
      with:
        registry: ghcr.io
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
    
    - name: Build and push Docker image
      uses: docker/build-push-action@v5
      with:
        context: ./services/${{ matrix.service }}
        push: true
        tags: |
          ${{ env.DOCKER_REGISTRY }}/${{ matrix.service }}:latest
          ${{ env.DOCKER_REGISTRY }}/${{ matrix.service }}:${{ github.sha }}

  deploy-dev:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    environment: development
    
    steps:
    - name: Deploy to development
      run: |
        echo "Deploying to development environment"
        # Script de deploy será criado na Sprint 2
```

## 🧪 Testing Strategy

### **Estrutura de Testes**
```
services/chat-service/
├── src/
├── tests/
│   ├── unit/           # Testes de unidade
│   ├── integration/    # Testes de integração
│   └── fixtures/       # Dados de teste
├── jest.config.js
└── package.json
```

### **Jest Configuration**
```javascript
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: [
    '<rootDir>/tests/**/*.test.ts',
    '<rootDir>/src/**/*.test.ts'
  ],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/app.ts'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts']
};
```

### **Package.json Scripts**
```json
{
  "scripts": {
    "dev": "nodemon src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src tests --ext .ts",
    "lint:fix": "eslint src tests --ext .ts --fix",
    "type-check": "tsc --noEmit",
    "clean": "rm -rf dist coverage"
  }
}
```

## 📊 Health Checks & Monitoring

### **Health Check Endpoint**
```typescript
// shared/middleware/health.ts
import { Request, Response } from 'express';
import { createClient } from 'redis';
import mongoose from 'mongoose';

interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  service: string;
  version: string;
  dependencies: {
    mongodb?: 'connected' | 'disconnected';
    redis?: 'connected' | 'disconnected';
    wooba_api?: 'available' | 'unavailable';
  };
  metrics: {
    uptime: number;
    memory: NodeJS.MemoryUsage;
    cpu: number;
  };
}

export const healthCheck = async (req: Request, res: Response) => {
  const health: HealthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: process.env.SERVICE_NAME || 'unknown',
    version: process.env.npm_package_version || '1.0.0',
    dependencies: {},
    metrics: {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage().user
    }
  };

  // Check MongoDB connection
  if (mongoose.connection.readyState === 1) {
    health.dependencies.mongodb = 'connected';
  } else {
    health.dependencies.mongodb = 'disconnected';
    health.status = 'unhealthy';
  }

  // Check Redis connection
  try {
    const redisClient = createClient({ url: process.env.REDIS_URI });
    await redisClient.ping();
    health.dependencies.redis = 'connected';
    await redisClient.quit();
  } catch (error) {
    health.dependencies.redis = 'disconnected';
    health.status = 'unhealthy';
  }

  const statusCode = health.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(health);
};
```

### **Basic Monitoring**
```yaml
# infrastructure/monitoring/docker-compose.monitoring.yml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/dashboards:/etc/grafana/provisioning/dashboards
      - ./grafana/datasources:/etc/grafana/provisioning/datasources

volumes:
  prometheus_data:
  grafana_data:
```

## ✅ Definition of Done

### **Critérios Obrigatórios**
- [ ] `docker-compose up` sobe todos os serviços sem erro
- [ ] Todos os health checks respondem HTTP 200
- [ ] Pipeline CI passa em todos os testes
- [ ] Linting e type checking sem erros
- [ ] Cobertura de testes > 70% em todos os serviços
- [ ] Documentação atualizada no README

### **Critérios de Qualidade**
- [ ] Hot-reload funcionando em desenvolvimento
- [ ] Logs estruturados em JSON
- [ ] Variáveis de ambiente documentadas
- [ ] Scripts de setup automatizados
- [ ] OpenAPI specs atualizadas

### **Critérios de Entrega**
- [ ] Demo para stakeholders (health checks + arquitetura)
- [ ] Handover para próxima sprint
- [ ] Retrospectiva documentada
- [ ] Planning da Sprint 2 realizado

## 📅 Cronograma Detalhado

### **Semana 1**

#### **Dias 1-2: Setup Inicial**
- **DevOps**: Estrutura do monorepo + Docker Compose
- **Tech Lead**: Definição da arquitetura + shared types
- **Backend**: Estrutura base dos serviços

#### **Dias 3-4: Implementação Core**
- **DevOps**: GitHub Actions CI/CD
- **Tech Lead**: Health checks + middleware compartilhado
- **Backend**: APIs básicas + testes

#### **Dia 5: Revisão e Ajustes**
- Code review
- Testes de integração
- Documentação
- Preparação para Semana 2

### **Semana 2**

#### **Dias 1-2: Polimento**
- Refinamentos baseados em testes
- Monitoramento básico
- Performance inicial

#### **Dias 3-4: Documentação**
- OpenAPI specs completas
- README detalhado
- Scripts de automação

#### **Dia 5: Demo e Handover**
- Demo interna
- Retrospectiva da sprint
- Planning da Sprint 2

## 🎯 Métricas de Sucesso

### **Técnicas**
- **Build Success Rate**: 100% (todos os builds devem passar)
- **Test Coverage**: >70% em todos os serviços
- **Code Quality**: 0 issues críticos no SonarQube
- **Security**: 0 vulnerabilidades high/critical

### **Operacionais**
- **Setup Time**: <30 minutos para novo desenvolvedor
- **Build Time**: <5 minutos por serviço
- **Local Startup**: <2 minutos para todos os serviços
- **Documentation**: 100% dos endpoints documentados

---

## 📋 Checklist da Sprint

### **Infraestrutura**
- [ ] Monorepo estruturado
- [ ] Docker Compose configurado
- [ ] MongoDB + Redis funcionando
- [ ] NGINX reverse proxy
- [ ] SSL certificates (desenvolvimento)

### **Microserviços**
- [ ] Chat Service (estrutura)
- [ ] Classifier Service (estrutura)
- [ ] Wooba Integration (estrutura)
- [ ] Context Service (estrutura)
- [ ] Frontend (estrutura básica)

### **CI/CD**
- [ ] GitHub Actions configurado
- [ ] Testes automatizados
- [ ] Build de Docker images
- [ ] Deploy automático (dev)

### **Documentação**
- [ ] README principal atualizado
- [ ] API documentation (OpenAPI)
- [ ] Environment variables documentadas
- [ ] Setup instructions testadas

### **Quality Assurance**
- [ ] Linting configurado
- [ ] Type checking habilitado
- [ ] Test coverage > 70%
- [ ] Security scan básico

---

**Próximo**: [Sprint 2 - Chat Service + Classificador](./sprint-02.md)