# Dynamic Ops - Chat AI para Cotações

Sistema de automação de atendimento de cotações offline via interface inteligente de chat (Dyna).

## 🚀 Quick Start

### Sprint 1 (Infraestrutura) - ATIVA ✅
```bash
# Clone e configure
git clone https://github.com/astracode/dynamic-ops.git
cd dynamic-ops
cp .env.example .env.local

# Instale e inicie
npm run install:all
npm run docker:up

# Teste
npm run health:check
# Abra: http://localhost:3000
```

### Sprint 2 (Sistema Completo) - PRONTA PARA ATIVAR 🔄
```bash
# Depois de testar Sprint 1, ative Sprint 2:
npm run activate:sprint2

# Configure API keys:
# OPENAI_API_KEY=sk-your-key
# WOOBA_API_KEY=your-key

# Restart e teste sistema completo
npm run docker:down && npm run docker:up
```

**📖 Guia completo:** [SPRINT2-ACTIVATION-GUIDE.md](./SPRINT2-ACTIVATION-GUIDE.md)

### Sprint 3 (Integração Avançada Wooba) - PRONTA PARA ATIVAR 🚀
```bash
# Depois de testar Sprint 2, ative Sprint 3:
npm run activate:sprint3

# Configure Wooba API:
# WOOBA_API_KEY=your-wooba-key
# WOOBA_API_URL=https://api.wooba.com.br/v1

# Restart e teste sistema avançado
npm run docker:down && npm run docker:up
```

**📖 Guia completo:** [SPRINT3-ACTIVATION-GUIDE.md](./SPRINT3-ACTIVATION-GUIDE.md)

## 🏗️ Arquitetura

### Microserviços
- **Chat Service** (Port 3001) - WebSocket + REST para chat
- **Classifier Service** (Port 3002) - IA para classificação de intenções  
- **Wooba Integration** (Port 3003) - Integração com API Wooba
- **Context Service** (Port 3004) - Gerenciamento de estado conversacional

### Frontend
- **React App** (Port 3000) - Interface de chat

### Infraestrutura
- **MongoDB** (Port 27017) - Banco de dados principal
- **Redis** (Port 6379) - Cache e sessões
- **NGINX** (Port 80/443) - API Gateway

## 🛠️ Desenvolvimento

### Comandos Úteis
```bash
# Desenvolvimento com hot-reload
npm run dev

# Rodar testes
npm run test

# Health check
npm run health:check

# Logs dos serviços
npm run docker:logs

# Ativar/Desativar Sprint 2
npm run activate:sprint2
npm run deactivate:sprint2
```

## 📊 Status dos Serviços

| Serviço | Sprint 1 | Sprint 2 | Sprint 3 | Status |
|---------|----------|----------|----------|--------|
| Frontend | ✅ Landing | 🔄 Chat completo | 🚀 Interface avançada | Pronto |
| Chat Service | ✅ Mock | 🔄 WebSocket + JWT | 🚀 Performance otimizada | Pronto |
| Classifier | ✅ Mock | 🔄 GPT-4o | 🚀 Cache inteligente | Pronto |
| Wooba Integration | ✅ Mock | 🔄 API real | 🚀 Sistema avançado | Pronto |
| Context Service | ✅ Mock | 🔄 Estado completo | 🚀 Analytics completo | Pronto |

## 📚 Documentação

- [📖 Documentação Completa](./docs/)
- [🏗️ Arquitetura](./docs/architecture/)  
- [🔄 Sprints](./docs/sprints/)
- [🔧 Setup Técnico](./docs/technical/)
- [🚀 Ativação Sprint 2](./SPRINT2-ACTIVATION-GUIDE.md)
- [🚀 Ativação Sprint 3](./SPRINT3-ACTIVATION-GUIDE.md)

## 🎯 Recursos da Sprint 2 (Comentados)

### 🚀 **Sprint 3 - Sistema Avançado (Comentado)**
- **⚡ Cache Inteligente** - Redis com estatísticas e TTL
- **🔍 Processamento Avançado** - Retry logic e fallbacks
- **📊 Formatação Rica** - Cotações com recomendações
- **🛡️ Tratamento Robusto** - Logs detalhados e recuperação
- **📈 Analytics** - Métricas de performance em tempo real
- **🔗 API Wooba Completa** - Todos os endpoints implementados

## 🎯 Recursos da Sprint 2

### 🤖 **Chat AI Completo**
- GPT-4o para classificação inteligente
- Entende: "Preciso passagens para Rio dia 15/09"
- Extrai: origem, destino, datas, tipo de tarifa
- Refinamentos: "ordenar por preço", "só voos manhã"

### 💬 **Interface Moderna**
- Design similar ao ChatGPT
- WebSocket em tempo real
- Indicadores de digitação
- Histórico de conversas

### 🔐 **Autenticação Completa**
- Sistema de login JWT
- Diferentes roles (operador, supervisor, admin)
- Sessões seguras
- Rate limiting

### ⚡ **Performance Otimizada**
- Cache Redis para classificações
- Conexão WebSocket persistente
- Health checks automáticos
- Logs estruturados

## 🔄 **Sistema "Virar a Chave"**

A **Sprint 2 está 100% implementada** mas comentada. Quando você confirmar que a Sprint 1 está funcionando:

```bash
# Um comando ativa tudo instantaneamente
npm run activate:sprint2
```

**Resultado:** Sistema completo de chat AI funcionando! 🎉

---

**Desenvolvido com ❤️ pela equipe Astracode**