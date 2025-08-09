# Dynamic Ops - Documentação Completa

Sistema de automação de atendimento de cotações offline via chat AI (Dyna).

## 📋 Índice

### 🏗️ Arquitetura
- [01-overview.md](./docs/architecture/01-overview.md) - Visão geral da arquitetura
- [02-microservices.md](./docs/architecture/02-microservices.md) - Detalhes dos microserviços
- [03-database-design.md](./docs/architecture/03-database-design.md) - Design do banco de dados
- [04-security.md](./docs/architecture/04-security.md) - Segurança e autenticação

### 🚀 Roadmap e Sprints
- [roadmap.md](./docs/sprints/roadmap.md) - Roadmap geral do projeto
- [sprint-01.md](./docs/sprints/sprint-01.md) - Setup inicial e infraestrutura
- [sprint-02.md](./docs/sprints/sprint-02.md) - Serviço de chat básico
- [sprint-03.md](./docs/sprints/sprint-03.md) - Classificador de intenção
- [sprint-04.md](./docs/sprints/sprint-04.md) - Integração com Wooba API
- [sprint-05.md](./docs/sprints/sprint-05.md) - Interface frontend
- [sprint-06.md](./docs/sprints/sprint-06.md) - Refinamentos e otimizações

### 🔧 Documentação Técnica
- [setup-development.md](./docs/technical/setup-development.md) - Configuração do ambiente
- [api-specifications.md](./docs/technical/api-specifications.md) - Especificações das APIs
- [deployment.md](./docs/technical/deployment.md) - Guia de deploy
- [monitoring.md](./docs/technical/monitoring.md) - Monitoramento e logs
- [testing.md](./docs/technical/testing.md) - Estratégia de testes

### 📊 Diagramas
- [system-architecture.md](./docs/diagrams/system-architecture.md) - Arquitetura do sistema
- [sequence-diagrams.md](./docs/diagrams/sequence-diagrams.md) - Diagramas de sequência
- [database-erd.md](./docs/diagrams/database-erd.md) - Diagrama do banco de dados

### 🔌 APIs
- [chat-service.md](./docs/apis/chat-service.md) - API do serviço de chat
- [classifier-service.md](./docs/apis/classifier-service.md) - API do classificador
- [wooba-integration.md](./docs/apis/wooba-integration.md) - Integração com Wooba
- [context-service.md](./docs/apis/context-service.md) - API do serviço de contexto

## 🎯 Objetivo

Substituir o modelo atual baseado em e-mails por uma interface inteligente em formato de chat (Dyna), utilizando arquitetura de microserviços para:

- Interpretar solicitações textuais dos operadores
- Realizar consultas na API da Wooba
- Exibir cotações formatadas
- Permitir refinamentos dos resultados
- Manter controle 100% no ambiente da aplicação

## 🛠️ Stack Tecnológica

- **Frontend**: React.js + TypeScript + Socket.IO
- **Backend**: Node.js + Express + TypeScript
- **IA**: OpenAI GPT-4o API
- **Banco de Dados**: MongoDB + Redis
- **Containerização**: Docker + Kubernetes
- **CI/CD**: GitHub Actions
- **Monitoramento**: Prometheus + Grafana

## 🚦 Status do Projeto

- ✅ Análise de requisitos
- ✅ Design da arquitetura  
- 🔄 Documentação técnica
- ⏳ Desenvolvimento (início previsto)

---

**Última atualização:** 2025-08-09
**Versão:** 1.0.0