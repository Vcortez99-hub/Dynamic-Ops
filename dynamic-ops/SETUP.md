# 🚀 Dynamic Ops - Setup Guide

Guia de configuração rápida para o ambiente de desenvolvimento do Dynamic Ops.

## ⚡ Quick Start (5 minutos)

### 1. Pré-requisitos
```bash
# Verificar versões
node --version  # >= 18.0.0
docker --version
git --version
```

### 2. Clone e Configure
```bash
# Clone o repositório
git clone https://github.com/astracode/dynamic-ops.git
cd dynamic-ops

# Configure as variáveis de ambiente
cp .env.example .env.local

# Edite o .env.local com suas chaves:
# OPENAI_API_KEY=sk-your-key
# WOOBA_API_KEY=your-key
```

### 3. Instale Dependências
```bash
# Instala todas as dependências do monorepo
npm run install:all
```

### 4. Inicie os Serviços
```bash
# Sobe todos os serviços com Docker
npm run docker:up

# Aguarde ~2 minutos para inicialização completa
```

### 5. Verifique a Instalação
```bash
# Execute health check
npm run health:check

# Se tudo estiver ✅, abra o browser:
# http://localhost:3000 - Frontend
# http://localhost/health - API Gateway
```

## 📊 Portas dos Serviços

| Serviço | Porta | URL |
|---------|-------|-----|
| Frontend | 3000 | http://localhost:3000 |
| API Gateway | 80 | http://localhost |
| Chat Service | 3001 | http://localhost:3001 |
| Classifier | 3002 | http://localhost:3002 |
| Wooba Integration | 3003 | http://localhost:3003 |
| Context Service | 3004 | http://localhost:3004 |
| MongoDB | 27017 | mongodb://localhost:27017 |
| Redis | 6379 | redis://localhost:6379 |

## 🛠️ Comandos de Desenvolvimento

```bash
# Desenvolvimento com hot-reload
npm run dev

# Ver logs dos serviços
npm run docker:logs

# Parar todos os serviços
npm run docker:down

# Rebuild e restart
npm run docker:build && npm run docker:up

# Limpeza completa
npm run docker:down && docker system prune -f
```

## 🧪 Testes e Qualidade

```bash
# Rodar todos os testes
npm run test

# Linting
npm run lint
npm run lint:fix

# Type checking
npm run type-check

# Limpeza
npm run clean
```

## 🐛 Troubleshooting

### Portas em uso
```bash
# Windows
netstat -ano | findstr :3000
# macOS/Linux  
lsof -ti:3000

# Matar processo
kill -9 <PID>
```

### Docker não inicia
```bash
# Reset Docker Desktop
# Windows/Mac: Settings > Troubleshoot > Reset to factory defaults

# Limpar containers e volumes
docker-compose down -v
docker system prune -a -f
```

### Erro de dependências
```bash
# Limpar cache npm
npm cache clean --force

# Reinstalar tudo
rm -rf node_modules package-lock.json
npm run clean
npm run install:all
```

### MongoDB não conecta
```bash
# Verificar logs
docker-compose logs mongodb

# Resetar volume
docker-compose down -v
docker volume rm dynamic-ops-mongodb-data
docker-compose up mongodb -d
```

## 🔧 Configuração IDE (VS Code)

### Extensões Recomendadas
1. **TypeScript + ESLint + Prettier**
2. **Docker** - Para gerenciar containers
3. **REST Client** - Testar APIs
4. **GitLens** - Git integrado

### Settings (`.vscode/settings.json`)
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.preferences.importModuleSpecifier": "relative",
  "docker.showStartPage": false
}
```

## 📈 Monitoramento

### Health Checks
```bash
# Verificar status de todos serviços
npm run health:check

# Health check individual
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
curl http://localhost:3004/health
```

### Logs
```bash
# Logs em tempo real
docker-compose logs -f

# Logs específico serviço
docker-compose logs -f chat-service
docker-compose logs -f mongodb
```

## 🚀 Deploy

### Development
```bash
# Já configurado - usa docker-compose
npm run docker:up
```

### Staging/Production
```bash
# Será configurado nas próximas sprints
# Kubernetes + Helm charts
```

## 📝 Estrutura do Projeto

```
dynamic-ops/
├── services/                # Microserviços
│   ├── chat-service/       # WebSocket + REST
│   ├── classifier-service/ # IA + NLP  
│   ├── wooba-integration/  # API Wooba
│   └── context-service/    # Estado das conversas
├── frontend/               # React app
├── shared/                 # Código compartilhado
├── infrastructure/         # Docker, NGINX
├── scripts/               # Scripts de automação
└── docs/                  # Documentação completa
```

## ✅ Checklist de Setup

- [ ] Node.js 18+ instalado
- [ ] Docker Desktop rodando
- [ ] Repositório clonado
- [ ] Variáveis de ambiente configuradas
- [ ] Dependências instaladas (`npm run install:all`)
- [ ] Serviços iniciados (`npm run docker:up`)
- [ ] Health check passou (`npm run health:check`)
- [ ] Frontend acessível (http://localhost:3000)
- [ ] API Gateway respondendo (http://localhost/health)

## 🆘 Suporte

- **Documentação Completa**: [./docs/](./docs/)
- **Issues**: GitHub Issues
- **Slack**: #dynamic-ops-dev

---

**🎉 Pronto! Agora você pode começar a desenvolver o Dynamic Ops.**

**Próximo passo**: [Sprint 2 - Implementar Chat + IA](./docs/sprints/sprint-02.md)