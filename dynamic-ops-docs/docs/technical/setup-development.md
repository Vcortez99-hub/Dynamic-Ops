# Setup - Ambiente de Desenvolvimento

## 📋 Pré-requisitos

### **Software Obrigatório**
- **Node.js 18+ LTS** - Runtime JavaScript
- **Docker Desktop** - Containerização
- **Git** - Controle de versão
- **VS Code** - IDE recomendada

### **Configuração Mínima**
- **RAM**: 16GB (8GB mínimo)
- **Storage**: 50GB livres
- **OS**: Windows 10+, macOS 10.15+, Ubuntu 20.04+

## 🚀 Instalação Rápida

### **1. Clone o Repositório**
```bash
git clone https://github.com/astracode/dynamic-ops.git
cd dynamic-ops
```

### **2. Configurar Variáveis de Ambiente**
```bash
# Copiar template
cp .env.example .env.local

# Editar variáveis necessárias
OPENAI_API_KEY=sk-...
WOOBA_API_KEY=your-wooba-key
WOOBA_API_URL=https://api.wooba.com/v1
```

### **3. Instalar Dependências**
```bash
# Root dependencies
npm install

# Install all services
npm run install:all
```

### **4. Iniciar Ambiente**
```bash
# Subir todos os serviços
docker-compose up

# Em outro terminal, verificar saúde
npm run health:check
```

### **5. Acessar Aplicação**
- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost
- **Swagger Docs**: http://localhost/docs

## 🔧 Comandos Úteis

### **Desenvolvimento**
```bash
# Iniciar em modo desenvolvimento
npm run dev

# Rebuild e restart específico serviço
docker-compose up --build chat-service

# Logs específico serviço
docker-compose logs -f classifier-service

# Reset completo
npm run clean:all
docker-compose down -v
```

### **Testes**
```bash
# Rodar todos os testes
npm run test

# Testes com coverage
npm run test:coverage

# Testes específico serviço
npm run test:chat-service
```

### **Qualidade do Código**
```bash
# Linting todos serviços
npm run lint

# Fix automático
npm run lint:fix

# Type checking
npm run type-check
```

## 🐳 Docker Compose Services

| Serviço | Porta | URL | Descrição |
|---------|-------|-----|-----------|
| frontend | 3000 | http://localhost:3000 | Interface React |
| nginx | 80/443 | http://localhost | API Gateway |
| chat-service | 3001 | http://localhost:3001 | WebSocket + REST |
| classifier-service | 3002 | http://localhost:3002 | IA Classification |
| wooba-integration | 3003 | http://localhost:3003 | API Wooba |
| context-service | 3004 | http://localhost:3004 | Session State |
| mongodb | 27017 | mongodb://localhost:27017 | Database |
| redis | 6379 | redis://localhost:6379 | Cache |

## 🛠️ VS Code Setup

### **Extensões Recomendadas**
```json
{
  "recommendations": [
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-jest",
    "ms-vscode-remote.remote-containers",
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint"
  ]
}
```

### **Settings**
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.preferences.importModuleSpecifier": "relative",
  "jest.autoRun": "watch"
}
```

## 🔍 Debugging

### **Backend Services**
```json
// .vscode/launch.json
{
  "configurations": [
    {
      "name": "Debug Chat Service",
      "type": "node",
      "request": "attach",
      "port": 9229,
      "restart": true,
      "localRoot": "${workspaceFolder}/services/chat-service",
      "remoteRoot": "/app"
    }
  ]
}
```

### **Frontend**
```bash
# React Developer Tools
# Redux DevTools Extension (se usado)
# Debug no Chrome DevTools
```

## 🚨 Troubleshooting

### **Problemas Comuns**

#### **Docker não inicia**
```bash
# Verificar Docker daemon
docker --version
docker ps

# Reset Docker Desktop
# Windows: Reset to factory defaults
# macOS: Troubleshoot -> Reset to factory defaults
```

#### **Porta já em uso**
```bash
# Encontrar processo usando porta
netstat -ano | findstr :3000  # Windows
lsof -ti:3000 # macOS/Linux

# Parar processo
kill -9 <PID>
```

#### **Dependências desatualizadas**
```bash
# Limpar cache npm
npm cache clean --force

# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

#### **Banco de dados não conecta**
```bash
# Verificar containers
docker ps | grep mongo
docker logs dynamic-ops_mongodb_1

# Resetar volumes
docker-compose down -v
docker-compose up mongodb redis
```

## 📊 Health Checks

### **Verificar Status**
```bash
# Script automático
npm run health:check

# Manual
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
curl http://localhost:3004/health
```

### **Resposta Esperada**
```json
{
  "status": "healthy",
  "service": "chat-service",
  "timestamp": "2025-08-09T10:30:00.000Z",
  "dependencies": {
    "mongodb": "connected",
    "redis": "connected"
  },
  "metrics": {
    "uptime": 120,
    "memory": { "rss": 50331648 }
  }
}
```

---

**Próximo**: [API Specifications](./api-specifications.md)