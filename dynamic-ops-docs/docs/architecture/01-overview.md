# Arquitetura - Visão Geral

## 📋 Índice
- [Introdução](#introdução)
- [Princípios Arquiteturais](#princípios-arquiteturais)
- [Visão Geral dos Componentes](#visão-geral-dos-componentes)
- [Stack Tecnológica](#stack-tecnológica)
- [Fluxo de Dados](#fluxo-de-dados)
- [Estratégia de Deployment](#estratégia-de-deployment)

## Introdução

O Dynamic Ops utiliza uma **arquitetura de microserviços** para garantir escalabilidade, manutenibilidade e isolamento de responsabilidades. O sistema é composto por serviços especializados que se comunicam via APIs REST e WebSockets.

## Princípios Arquiteturais

### 1. **Separação de Responsabilidades**
Cada microserviço tem uma responsabilidade bem definida:
- **Chat Service**: Interface e comunicação em tempo real
- **Classifier Service**: Análise e classificação de intenções
- **Wooba Integration Service**: Comunicação exclusiva com API Wooba
- **Context Service**: Gerenciamento de estado e sessões

### 2. **Isolamento de Dados**
- Cada serviço possui seu próprio banco de dados
- Comunicação entre serviços via APIs
- Cache compartilhado apenas para dados de sessão

### 3. **Segurança por Design**
- Autenticação JWT em todos os endpoints
- Comunicação HTTPS/WSS obrigatória
- Rate limiting por usuário e serviço
- Logs de auditoria completos

### 4. **Escalabilidade Horizontal**
- Serviços stateless (exceto cache de sessão)
- Load balancing automático
- Auto-scaling baseado em métricas

## Visão Geral dos Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│                   React.js + Socket.IO                      │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ HTTPS/WSS
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                    API GATEWAY                              │
│                  (NGINX + Load Balancer)                   │
└─────────┬───────────────┬───────────────┬───────────────────┘
          │               │               │
          │ HTTP/REST     │ HTTP/REST     │ HTTP/REST
          │               │               │
┌─────────▼──┐   ┌────────▼────────┐   ┌─▼──────────────────┐
│CHAT SERVICE│   │CLASSIFIER SERVICE│   │WOOBA INTEGRATION   │
│Node.js     │   │Node.js + OpenAI │   │SERVICE             │
│MongoDB     │   │Redis Cache      │   │Node.js + MongoDB   │
└─────────┬──┘   └────────┬────────┘   └─┬──────────────────┘
          │               │               │
          │               │               │ HTTP/REST
          │               │               │
          │        ┌──────▼──────┐        │
          │        │CONTEXT      │        │
          └────────▶SERVICE       ◀───────┘
                   │Node.js      │
                   │Redis        │
                   └─────────────┘
```

## Stack Tecnológica

### **Frontend**
- **React.js 18+** - Interface de usuário
- **TypeScript** - Tipagem estática
- **Socket.IO Client** - Comunicação real-time
- **Material-UI** - Componentes UI
- **React Query** - Gerenciamento de estado servidor

### **Backend**
- **Node.js 18+ LTS** - Runtime JavaScript
- **Express.js** - Framework web
- **TypeScript** - Tipagem estática
- **Socket.IO** - WebSocket server
- **Joi/Zod** - Validação de dados

### **Banco de Dados**
- **MongoDB** - Banco principal (documentos)
- **Redis** - Cache e sessões
- **Mongoose** - ODM para MongoDB

### **IA e Integração**
- **OpenAI GPT-4o** - Processamento de linguagem natural
- **Axios** - Cliente HTTP para APIs externas
- **Wooba API** - Integração de cotações

### **DevOps e Infraestrutura**
- **Docker** - Containerização
- **Kubernetes** - Orquestração
- **NGINX** - Reverse proxy e load balancer
- **Prometheus + Grafana** - Monitoramento
- **GitHub Actions** - CI/CD

## Fluxo de Dados

### 1. **Fluxo de Cotação Padrão**
```
Operador → Frontend → Chat Service → Classifier Service → Wooba Service → Resposta
                 ↓                                              ↓
            Context Service ←──────────────────────────────────────
```

### 2. **Fluxo de Refinamento**
```
Operador → Frontend → Chat Service → Context Service → Wooba Service → Resposta
```

### 3. **Fluxo de Informação Geral**
```
Operador → Frontend → Chat Service → Classifier Service → OpenAI → Resposta
```

## Estratégia de Deployment

### **Ambientes**

1. **Development**
   - Docker Compose local
   - Banco MongoDB local
   - Redis local
   - Hot-reload habilitado

2. **Staging**
   - Kubernetes cluster
   - MongoDB Atlas (desenvolvimento)
   - Redis Cloud
   - SSL/TLS habilitado

3. **Production**
   - Kubernetes cluster
   - MongoDB Atlas (produção)
   - Redis Cloud (cluster)
   - CDN para frontend
   - Monitoramento completo

### **Pipeline CI/CD**

```
git push → GitHub Actions → Tests → Build → Docker Registry → K8s Deploy
```

1. **Testes automatizados** (unit + integration)
2. **Build das imagens Docker**
3. **Push para registry**
4. **Deploy automático no K8s**
5. **Health checks** e rollback automático

## Considerações de Performance

### **Otimizações**
- **Cache Redis** para respostas frequentes
- **Connection pooling** para bancos de dados
- **Compressão gzip** nas APIs
- **CDN** para assets estáticos
- **Lazy loading** no frontend

### **Monitoramento**
- **Métricas de negócio**: tempo de resposta, cotações/hora
- **Métricas técnicas**: CPU, memória, latência
- **Logs estruturados** com correlação entre serviços
- **Alertas** por Slack/Teams

## Próximos Passos

1. ✅ Definir arquitetura geral
2. 🔄 Detalhar cada microserviço
3. ⏳ Criar especificações de API
4. ⏳ Implementar MVP
5. ⏳ Testes e otimizações

---

**Próximo**: [Detalhes dos Microserviços](./02-microservices.md)