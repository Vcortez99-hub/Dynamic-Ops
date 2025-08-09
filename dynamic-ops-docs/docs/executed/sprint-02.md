# Sprint 2: Chat Service + Classificador

**Duração**: 2 semanas  
**Objetivo**: Implementar chat em tempo real + IA para classificação de intenções  

## 🎯 Objetivos

### **Principais**
1. WebSocket server funcionando (Socket.IO)
2. Frontend React com chat interface
3. Classificador de intenção via GPT-4o
4. Autenticação JWT básica
5. Processamento de linguagem natural

### **Secundários**
- Cache de classificações
- Rate limiting básico
- Interface responsiva
- Logs estruturados

## 📦 User Stories

### **US-005: Chat em tempo real**
- Operador envia mensagens via WebSocket
- Recebe respostas em tempo real
- Indicadores de digitação/processamento
- **3 pontos**

### **US-006: Classificador de intenção**
- Sistema classifica: cotação_viagem, informacao_geral, fora_de_escopo
- Extrai parâmetros (origem, destino, datas)
- Cache no Redis (1h TTL)
- **5 pontos**

### **US-007: Interface de chat**
- UI/UX similar ao ChatGPT
- Histórico de mensagens
- Responsivo (desktop + mobile)
- **3 pontos**

## 🏗️ Implementação Técnica

### **Chat Service Architecture**
```typescript
// WebSocket Events
interface ClientEvents {
  'message': (data: MessageInput) => void;
  'typing': () => void;
  'join_session': (sessionId: string) => void;
}

interface ServerEvents {
  'message': (data: MessageOutput) => void;
  'typing': (userId: string) => void;
  'error': (error: ErrorResponse) => void;
}
```

### **Classifier Service**
```typescript
interface ClassificationRequest {
  message: string;
  context?: ConversationContext;
  userId: string;
}

interface ClassificationResponse {
  intent: 'cotacao_viagem' | 'informacao_geral' | 'fora_de_escopo';
  confidence: number;
  parameters: ExtractedParameters;
  processingTime: number;
}
```

## ✅ Definition of Done

- [ ] Operador consegue enviar/receber mensagens
- [ ] Classificação de intenção >85% precisão
- [ ] Interface responsiva funcionando
- [ ] Tempo resposta <3 segundos
- [ ] Testes unitários >70% coverage
- [ ] WebSocket connection handling robusto

---

**Próximo**: [Sprint 3 - Integração Wooba + Frontend](./sprint-03.md)