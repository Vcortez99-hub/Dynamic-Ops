# 🚀 Sprint 2 - Guia de Ativação

## ✨ **Sistema "Virar a Chave" da Sprint 2**

Todo o código da **Sprint 2** está implementado e **comentado**, pronto para ser ativado instantaneamente quando você terminar de testar a Sprint 1.

---

## 🔧 **Como Ativar a Sprint 2**

### **1. Comando de Ativação Automática**
```bash
# Execute este comando para ativar todas as funcionalidades da Sprint 2
npm run activate:sprint2
```

### **2. Configure suas API Keys**
```bash
# Edite o .env.local com suas chaves
OPENAI_API_KEY=sk-your-actual-openai-key
WOOBA_API_KEY=your-actual-wooba-key
```

### **3. Reinstale Dependências**
```bash
# Reinstalar com novas dependências da Sprint 2
npm run install:all
```

### **4. Reinicie os Serviços**
```bash
# Restart para aplicar mudanças
npm run docker:down
npm run docker:up
```

### **5. Teste o Sistema Completo**
```bash
# Verificar que tudo está funcionando
npm run health:check

# Abrir no browser
# http://localhost:3000
```

---

## 🎯 **O que será Ativado**

### **Chat Service (Completo)**
- ✅ **WebSocket em tempo real** - Mensagens instantâneas
- ✅ **Autenticação JWT** - Login seguro
- ✅ **Gerenciamento de sessões** - Múltiplas conversas
- ✅ **Rate limiting** - Proteção contra spam
- ✅ **Middleware de validação** - Dados seguros

### **Classifier Service (IA Completa)**
- ✅ **Integração GPT-4o** - Classificação inteligente
- ✅ **Cache Redis** - Respostas rápidas
- ✅ **Extração de parâmetros** - Origem, destino, datas
- ✅ **Confiança da classificação** - Scores de precisão
- ✅ **Contexto conversacional** - Memória de conversa

### **Frontend (Interface Completa)**
- ✅ **Interface de chat moderna** - Similar ao ChatGPT
- ✅ **Autenticação com login** - Tela de login
- ✅ **Indicadores visuais** - Digitando, processando
- ✅ **Histórico de mensagens** - Scroll infinito
- ✅ **Responsivo** - Mobile e desktop

### **Funcionalidades Extras**
- ✅ **Typing indicators** - Mostra quem está digitando
- ✅ **Status online/offline** - Conexão WebSocket
- ✅ **Logs estruturados** - Debug facilitado
- ✅ **Error handling** - Tratamento de erros robusto

---

## 📊 **Estado Atual vs Sprint 2**

| Funcionalidade | Sprint 1 | Sprint 2 (Comentado) |
|----------------|----------|----------------------|
| **Chat básico** | Mock | ✅ WebSocket real-time |
| **IA Classification** | Mock | ✅ GPT-4o integration |
| **Interface** | Landing page | ✅ Chat completo |
| **Autenticação** | Nenhuma | ✅ JWT + login |
| **API Wooba** | Mock | ✅ Mock + estrutura |
| **Database** | Schema | ✅ Operações completas |

---

## 🛠️ **Comandos Disponíveis**

```bash
# Ativar Sprint 2
npm run activate:sprint2

# Desativar Sprint 2 (voltar para Sprint 1)
npm run deactivate:sprint2

# Ver status atual da sprint
npm run sprint:status

# Health check com novos endpoints
npm run health:check

# Ver logs detalhados
npm run docker:logs
```

---

## 📝 **Exemplos de Uso Após Ativação**

### **1. Login na Aplicação**
```
URL: http://localhost:3000/login
Usuário: admin@dynamic.com
Senha: (será definida no primeiro setup)
```

### **2. Chat com Dyna AI**
```
Usuário: "Preciso de passagens para Rio dia 15/09"
Dyna: "Entendi! Você quer passagens para Rio de Janeiro no dia 15 de setembro. 
       Qual seria a cidade de origem?"

Usuário: "São Paulo, ida e volta"  
Dyna: "Perfeito! Vou buscar opções de voos de São Paulo para Rio de Janeiro 
       para ida no dia 15/09. Qual seria a data de volta?"
```

### **3. Refinamentos**
```
Usuário: "Ordenar por menor preço"
Dyna: "Claro! Reordenei os resultados por menor preço..."

Usuário: "Só voos da manhã"
Dyna: "Filtrei apenas voos com saída pela manhã..."
```

---

## 🔍 **Como Verificar que Funcionou**

### **1. Health Checks**
```bash
curl http://localhost:3001/health  # Chat service
curl http://localhost:3002/health  # Classifier service  
curl http://localhost:3003/health  # Wooba integration
curl http://localhost:3004/health  # Context service
```

### **2. WebSocket Test**
- Abra http://localhost:3000
- Deveria ver tela de login (não mais landing page)
- Após login, interface de chat completa
- Mensagens em tempo real funcionando

### **3. IA Classification**
```bash
curl -X POST http://localhost:3002/api/classify/intent \
  -H "Content-Type: application/json" \
  -d '{"message": "Preciso de passagens para SP"}'

# Resposta esperada:
{
  "intent": "cotacao_viagem",
  "confidence": 0.95,
  "parameters": {
    "destino": "São Paulo"
  }
}
```

---

## 🚨 **Troubleshooting**

### **Se algo não funcionar:**

1. **Verificar logs:**
```bash
npm run docker:logs
```

2. **Reinstalar dependências:**
```bash
npm run clean && npm run install:all
```

3. **Restart completo:**
```bash
npm run docker:down
docker system prune -f
npm run docker:up
```

4. **Verificar API keys:**
```bash
# Garantir que .env.local tem:
OPENAI_API_KEY=sk-...
WOOBA_API_KEY=...
```

### **Para reverter para Sprint 1:**
```bash
npm run deactivate:sprint2
npm run docker:down && npm run docker:up
```

---

## 🎉 **Resultado Final**

Após ativação, você terá:

- 🤖 **Chat AI funcionando** com GPT-4o  
- 💬 **Interface moderna** de chat
- 🔐 **Sistema de login** completo
- ⚡ **Tempo real** via WebSocket
- 🧠 **IA que entende** cotações de viagem
- 📊 **Logs e monitoramento** completos

---

## 📞 **Quando Ativar**

✅ **Ative quando:**
- Terminar de testar a Sprint 1
- Confirmar que todos health checks passam
- Configurar as API keys necessárias
- Quiser testar funcionalidades completas

🚫 **Não ative se:**
- Sprint 1 ainda tem problemas
- Não tem as API keys configuradas
- Quer focar apenas na infraestrutura

---

**🔑 Comando mágico:** `npm run activate:sprint2`

**🎯 Resultado:** Sistema completo funcionando em segundos!