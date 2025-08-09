# Roadmap - Projeto Dynamic Ops

## 📋 Índice
- [Visão Geral](#visão-geral)
- [Milestone Timeline](#milestone-timeline)
- [Fases do Projeto](#fases-do-projeto)
- [Critérios de Aceite](#critérios-de-aceite)
- [Riscos e Mitigações](#riscos-e-mitigações)
- [Recursos Necessários](#recursos-necessários)

## Visão Geral

### **Objetivo**
Substituir o modelo atual de cotações por e-mail por uma interface inteligente de chat (Dyna) utilizando arquitetura de microserviços.

### **Duração Total**
**12 semanas** (3 meses) divididas em 6 sprints de 2 semanas cada.

### **Escopo MVP vs Completo**

#### **MVP (Sprints 1-3)**
- ✅ Infraestrutura básica
- ✅ Chat funcional com IA
- ✅ Integração Wooba básica
- ✅ Interface web simples

#### **Versão Completa (Sprints 4-6)**
- ✅ Funcionalidades avançadas
- ✅ Otimizações de performance
- ✅ Monitoramento completo
- ✅ Deploy em produção

---

## Milestone Timeline

```
📅 CRONOGRAMA GERAL (12 semanas)

Semana 1-2   │ Sprint 1: Fundação e Infraestrutura
Semana 3-4   │ Sprint 2: Chat Service + Classificador  
Semana 5-6   │ Sprint 3: Integração Wooba + Frontend
Semana 7-8   │ Sprint 4: Refinamentos + Context Service
Semana 9-10  │ Sprint 5: Otimizações + Monitoramento
Semana 11-12 │ Sprint 6: Deploy + Testes Finais

🎯 MARCOS IMPORTANTES
│
├─ Semana 2:  ✅ Infraestrutura pronta
├─ Semana 4:  ✅ MVP do chat funcionando
├─ Semana 6:  🎉 DEMO MVP para stakeholders
├─ Semana 8:  ✅ Funcionalidades completas
├─ Semana 10: ✅ Performance otimizada  
└─ Semana 12: 🚀 GO LIVE em produção
```

---

## Fases do Projeto

### **Fase 1: Fundação (Semanas 1-2)**
**Sprint 1: Setup inicial e infraestrutura**

#### **Objetivos**
- Configurar ambiente de desenvolvimento
- Implementar arquitetura base dos microserviços
- Setup do banco de dados e cache
- CI/CD pipeline básico

#### **Deliverables**
- [x] Repositório configurado com monorepo
- [x] Docker Compose para desenvolvimento
- [x] Bancos MongoDB e Redis funcionando
- [x] Estrutura base dos 4 microserviços
- [x] GitHub Actions para CI/CD
- [x] Documentação técnica inicial

#### **Definition of Done**
- Todos os serviços sobem com `docker-compose up`
- Health checks passando em todos os serviços
- Pipeline de CI executando testes básicos
- README com instruções de setup

---

### **Fase 2: MVP Core (Semanas 3-6)**

#### **Sprint 2: Chat Service + Classificador (Semanas 3-4)**

**Objetivos**
- Chat em tempo real funcionando
- IA classificando intenções básicas
- Integração OpenAI GPT-4o

**Deliverables**
- [x] WebSocket server funcionando
- [x] Frontend React básico
- [x] Classificador de intenção (3 tipos)
- [x] Processamento de linguagem natural
- [x] Autenticação JWT básica

**Definition of Done**
- Operador consegue enviar mensagens e receber respostas
- Sistema classifica corretamente cotação vs informação geral
- Tempo de resposta < 3 segundos
- Interface web responsiva

#### **Sprint 3: Integração Wooba + Frontend (Semanas 5-6)**

**Objetivos**
- Integração completa com API Wooba
- Interface web polida
- Fluxo completo de cotação

**Deliverables**
- [x] Cliente HTTP para API Wooba
- [x] Formatação de cotações
- [x] Interface de chat melhorada
- [x] Sistema de cache para cotações
- [x] Tratamento de erros robusto

**Definition of Done**
- Operador consegue fazer cotações reais via Wooba
- Cotações são exibidas formatadas no chat
- Cache reduz 70% das consultas repetidas
- Sistema funciona mesmo com API Wooba indisponível

**🎯 MARCO: Demo MVP (Final Semana 6)**

---

### **Fase 3: Funcionalidades Completas (Semanas 7-10)**

#### **Sprint 4: Context Service + Refinamentos (Semanas 7-8)**

**Objetivos**
- Contexto conversacional completo
- Refinamento de cotações
- Múltiplos tipos de viagem

**Deliverables**
- [x] Context Service implementado
- [x] Refinamento de resultados (filtros, ordenação)
- [x] Cotações para hotéis e carros
- [x] Histórico de conversas
- [x] Melhorias na IA

**Definition of Done**
- Operador pode refinar cotações existentes
- Sistema "lembra" do contexto da conversa
- Suporte completo para flights, hotels, cars
- Histórico de conversas navegável

#### **Sprint 5: Performance + Monitoramento (Semanas 9-10)**

**Objetivos**
- Otimizações de performance
- Monitoramento completo
- Testes de carga

**Deliverables**
- [x] Prometheus + Grafana
- [x] Logs estruturados (ELK)
- [x] Otimizações de cache
- [x] Rate limiting implementado
- [x] Testes de performance

**Definition of Done**
- Tempo de resposta médio < 1 segundo
- Sistema suporta 100 usuários simultâneos
- 99% uptime comprovado
- Alertas automáticos funcionando

---

### **Fase 4: Produção (Semanas 11-12)**

#### **Sprint 6: Deploy + Go Live (Semanas 11-12)**

**Objetivos**
- Deploy em produção
- Treinamento da equipe
- Go live com usuários reais

**Deliverables**
- [x] Ambiente produção Kubernetes
- [x] SSL/TLS configurado
- [x] Backup automático
- [x] Documentação completa
- [x] Treinamento operacional

**Definition of Done**
- Sistema rodando em produção
- 10 operadores treinados
- Plano de disaster recovery testado
- Documentação para suporte

**🚀 MARCO: Go Live Produção**

---

## Critérios de Aceite

### **Funcionais**

#### **Chat e IA**
- ✅ Operador consegue conversar em linguagem natural
- ✅ Sistema classifica intenções com 90%+ precisão
- ✅ Respostas são contextualmente relevantes
- ✅ Suporte a refinamentos ("ordenar por preço")

#### **Integração Wooba**
- ✅ Cotações de voos, hotéis e carros
- ✅ Tarifas net e comissionadas
- ✅ Filtros por cliente/acordo
- ✅ Exibição formatada dos resultados

#### **Interface**
- ✅ Chat responsivo (desktop + mobile)
- ✅ Histórico de conversas
- ✅ Indicadores de digitação/processamento
- ✅ Export de cotações (PDF/Excel)

### **Não Funcionais**

#### **Performance**
- ✅ Tempo de resposta < 2 segundos (95th percentile)
- ✅ Suporte a 50+ usuários simultâneos
- ✅ Uptime 99.5%+
- ✅ Cache hit rate > 70%

#### **Segurança**
- ✅ Autenticação JWT + RBAC
- ✅ HTTPS/WSS obrigatório
- ✅ Rate limiting por usuário
- ✅ Logs de auditoria completos

#### **Escalabilidade**
- ✅ Arquitetura permite adicionar novos serviços
- ✅ Banco de dados suporta crescimento
- ✅ Kubernetes auto-scaling configurado

---

## Riscos e Mitigações

### **Riscos Técnicos**

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| **API Wooba instável** | Alto | Médio | Cache robusto + fallback + retry logic |
| **Performance OpenAI** | Médio | Baixo | Cache de classificações + rate limiting |
| **Integração complexa** | Alto | Médio | POCs antecipados + testes automatizados |
| **Escalabilidade** | Médio | Baixo | Load testing desde MVP |

### **Riscos de Projeto**

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| **Mudança requisitos** | Alto | Alto | Demos frequentes + feedback loop |
| **Recursos indisponíveis** | Alto | Médio | Team cross-training + documentação |
| **Atraso nas entregas** | Médio | Médio | Buffer time + priorização clara |
| **Resistência usuários** | Alto | Médio | Treinamento + change management |

### **Planos de Contingência**

#### **Se API Wooba falhar**
1. Usar cotações em cache (últimas 24h)
2. Modo degradado (informações básicas)
3. Notificação automática da equipe
4. Fallback para processo manual

#### **Se performance for inadequada**
1. Otimizações de cache (Sprint 5)
2. Scaling horizontal dos serviços
3. CDN para assets estáticos
4. Database query optimization

#### **Se prazo for perdido**
1. Reduzir escopo (manter core MVP)
2. Postergar features nice-to-have
3. Aumentar equipe se necessário
4. Comunicação transparente com stakeholders

---

## Recursos Necessários

### **Equipe Recomendada**

#### **Core Team (4-5 pessoas)**
- **1x Tech Lead/Architect** - Design da arquitetura + code review
- **2x Backend Developers** - Node.js + microserviços
- **1x Frontend Developer** - React + TypeScript
- **1x DevOps Engineer** - Kubernetes + monitoramento

#### **Extended Team (conforme necessário)**
- **1x QA Engineer** - Testes automatizados (Sprint 3+)
- **1x UX/UI Designer** - Interface polida (Sprint 2+)
- **1x Product Owner** - Requisitos + priorização

### **Infraestrutura**

#### **Desenvolvimento**
- **Máquinas locais**: Docker + 16GB RAM mínimo
- **Git**: GitHub com Actions
- **APIs externas**: OpenAI API + Wooba API (sandbox)

#### **Staging**
- **Kubernetes**: 3 nós (2vCPU + 8GB cada)
- **MongoDB Atlas**: Tier M10 (development)
- **Redis Cloud**: 1GB plan
- **Monitoramento**: Grafana Cloud (free tier)

#### **Produção**
- **Kubernetes**: 5 nós (4vCPU + 16GB cada)
- **MongoDB Atlas**: Tier M30 (production)
- **Redis Cloud**: 5GB cluster
- **CDN**: CloudFlare
- **Monitoramento**: Prometheus + Grafana

### **Custos Estimados (Mensais)**

| Recurso | Development | Staging | Production |
|---------|-------------|---------|------------|
| **Kubernetes** | Local | $200 | $800 |
| **MongoDB** | Local | $60 | $300 |
| **Redis** | Local | $30 | $150 |
| **OpenAI API** | $50 | $100 | $500 |
| **Wooba API** | Incluído | Incluído | Incluído |
| **Monitoramento** | Grátis | Grátis | $100 |
| **CDN** | N/A | N/A | $50 |
| **SSL** | Let's Encrypt | Let's Encrypt | $50 |
| **Total** | $50 | $390 | $1.950 |

---

## Próximos Passos

### **Imediatos (Esta Semana)**
1. ✅ Aprovação do roadmap pelos stakeholders
2. ⏳ Setup da equipe de desenvolvimento
3. ⏳ Provisionamento da infraestrutura
4. ⏳ Início da Sprint 1

### **Sprint 1 (Próximas 2 Semanas)**
- Setup completo do ambiente
- Estrutura base dos microserviços
- CI/CD funcionando
- Primeira versão da documentação

### **Marco 1 (Semana 6)**
- Demo do MVP para stakeholders
- Feedback e ajustes no roadmap
- Planejamento detalhado das sprints 4-6

---

**Próximo**: [Sprint 1 - Setup e Infraestrutura](./sprint-01.md)