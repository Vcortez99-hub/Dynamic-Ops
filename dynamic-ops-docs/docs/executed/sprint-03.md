# Sprint 3: Integração Wooba + Frontend

**Duração**: 2 semanas  
**Objetivo**: Integração completa com API Wooba + interface polida

## 🎯 Objetivos

### **Principais**
1. Cliente HTTP para API Wooba
2. Formatação e exibição de cotações
3. Cache inteligente de resultados
4. Tratamento de erros robusto
5. Interface melhorada

## 📦 User Stories

### **US-008: Integração Wooba**
- Cotações de voos via API Wooba
- Suporte a tarifas net/comissionadas
- Cache de 5 minutos para consultas similares
- **8 pontos**

### **US-009: Exibição de cotações**
- Formatação clara dos resultados
- Filtros básicos (preço, horário)
- Export para PDF/Excel
- **5 pontos**

### **US-010: Error handling**
- Fallback quando API indisponível
- Retry logic com exponential backoff
- Mensagens de erro user-friendly
- **3 pontos**

## 🏗️ Implementação

### **Wooba Integration**
```typescript
interface WoobaQuoteRequest {
  origem: string;
  destino: string;
  dataIda: string;
  dataVolta?: string;
  passageiros: number;
  tipoTarifa: 'net' | 'comissionada';
}

interface WoobaQuoteResponse {
  quotes: Quote[];
  metadata: {
    searchTime: number;
    totalResults: number;
    cached: boolean;
  };
}
```

## ✅ Definition of Done

- [ ] Cotações reais funcionando via Wooba
- [ ] Cache reduz 70% das consultas
- [ ] Sistema funciona offline (cached data)
- [ ] Interface polida e responsiva
- [ ] Tempo de resposta <2 segundos

🎯 **MARCO: Demo MVP (Final da Sprint)**

---

**Próximo**: [Sprint 4 - Context Service + Refinamentos](./sprint-04.md)