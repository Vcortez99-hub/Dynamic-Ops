# Arquitetura - Segurança e Autenticação

## 📋 Índice
- [Modelo de Segurança](#modelo-de-segurança)
- [Autenticação JWT](#autenticação-jwt)
- [Autorização RBAC](#autorização-rbac)
- [Segurança de Comunicação](#segurança-de-comunicação)
- [Rate Limiting](#rate-limiting)
- [Auditoria e Logs](#auditoria-e-logs)
- [Proteção de Dados](#proteção-de-dados)
- [Compliance e LGPD](#compliance-e-lgpd)

## Modelo de Segurança

### **Princípios de Segurança**
- **Zero Trust Architecture**: Nunca confiar, sempre verificar
- **Defense in Depth**: Múltiplas camadas de segurança
- **Least Privilege**: Acesso mínimo necessário
- **Security by Design**: Segurança desde o início

### **Threat Model**
```
┌─────────────────────────────────────────────────────────┐
│                    EXTERNAL THREATS                     │
├─────────────────────────────────────────────────────────┤
│ • DDoS Attacks        • SQL/NoSQL Injection            │
│ • Man-in-the-Middle   • Brute Force                    │
│ • Data Exfiltration   • Social Engineering             │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                      │
├─────────────────────────────────────────────────────────┤
│ 🛡️  WAF + DDoS Protection                              │
│ 🔐  TLS 1.3 + Certificate Pinning                      │
│ 🎫  JWT Authentication + MFA                           │
│ 👥  RBAC Authorization                                  │
│ 🚦  Rate Limiting + Throttling                         │
│ 🔍  Input Validation + Sanitization                    │
│ 📊  Monitoring + Incident Response                     │
└─────────────────────────────────────────────────────────┘
```

---

## Autenticação JWT

### **JWT Token Structure**
```typescript
interface JWTPayload {
  // Standard claims
  sub: string;      // User ID
  iat: number;      // Issued at
  exp: number;      // Expires at  
  aud: string;      // Audience
  iss: string;      // Issuer
  
  // Custom claims
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    department: string;
    permissions: Permission[];
  };
  
  // Session info
  sessionId: string;
  deviceId: string;
  ipAddress: string;
}

type UserRole = 'operator' | 'supervisor' | 'admin' | 'manager';
type Permission = 'chat:read' | 'chat:write' | 'quotes:read' | 'admin:write';
```

### **Token Management**
```typescript
// Token Service
class TokenService {
  // Access Token: 15 minutos
  generateAccessToken(user: User): string {
    return jwt.sign(
      { 
        sub: user.id,
        user: user.toSafeObject(),
        sessionId: generateUUID(),
        deviceId: request.deviceId,
        ipAddress: request.ip
      },
      JWT_SECRET,
      { 
        expiresIn: '15m',
        audience: 'dynamic-ops-api',
        issuer: 'dynamic-ops-auth'
      }
    );
  }
  
  // Refresh Token: 7 dias (armazenado no Redis)
  generateRefreshToken(userId: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    redis.setex(
      `refresh:${userId}:${token}`, 
      7 * 24 * 60 * 60, // 7 dias
      JSON.stringify({ userId, createdAt: Date.now() })
    );
    return token;
  }
}
```

### **Middleware de Autenticação**
```typescript
export const authenticateToken = async (
  req: Request, 
  res: Response, 
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token required' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    
    // Verificar se token não foi revogado
    const isRevoked = await redis.get(`revoked:${token}`);
    if (isRevoked) {
      return res.status(401).json({ error: 'Token revoked' });
    }
    
    // Verificar rate limiting por usuário
    const rateLimitKey = `rate_limit:user:${decoded.sub}`;
    const currentCount = await redis.incr(rateLimitKey);
    
    if (currentCount === 1) {
      await redis.expire(rateLimitKey, 60); // 1 minuto
    }
    
    if (currentCount > 100) { // 100 requests por minuto
      return res.status(429).json({ error: 'Rate limit exceeded' });
    }
    
    req.user = decoded.user;
    req.sessionId = decoded.sessionId;
    next();
    
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

---

## Autorização RBAC

### **Role-Based Access Control**
```typescript
interface Role {
  name: UserRole;
  permissions: Permission[];
  description: string;
}

const ROLES: Record<UserRole, Role> = {
  operator: {
    name: 'operator',
    permissions: [
      'chat:read',
      'chat:write', 
      'quotes:read'
    ],
    description: 'Operador básico - pode usar o chat e ver cotações'
  },
  
  supervisor: {
    name: 'supervisor', 
    permissions: [
      'chat:read',
      'chat:write',
      'quotes:read',
      'reports:read',
      'users:read'
    ],
    description: 'Supervisor - pode ver relatórios e usuários'
  },
  
  admin: {
    name: 'admin',
    permissions: [
      'chat:read',
      'chat:write', 
      'quotes:read',
      'quotes:admin',
      'reports:read',
      'reports:write',
      'users:read',
      'users:write',
      'admin:write'
    ],
    description: 'Administrador - acesso completo'
  }
};
```

### **Middleware de Autorização**
```typescript
export const requirePermission = (permission: Permission) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const userPermissions = req.user.permissions;
    
    if (!userPermissions.includes(permission)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        required: permission,
        userRole: req.user.role
      });
    }
    
    next();
  };
};

// Uso nas rotas
router.post('/api/chat/sessions', 
  authenticateToken,
  requirePermission('chat:write'),
  createChatSession
);

router.get('/api/admin/users',
  authenticateToken, 
  requirePermission('admin:write'),
  listUsers
);
```

---

## Segurança de Comunicação

### **TLS/SSL Configuration**
```nginx
# NGINX SSL config
server {
    listen 443 ssl http2;
    
    # SSL certificates
    ssl_certificate /etc/ssl/certs/dynamic-ops.crt;
    ssl_certificate_key /etc/ssl/private/dynamic-ops.key;
    
    # SSL protocols and ciphers
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-CHACHA20-POLY1305;
    ssl_prefer_server_ciphers off;
    
    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'";
}
```

### **Certificate Pinning (Frontend)**
```typescript
// Certificate pinning para APIs críticas
const pinnedCertificates = {
  'api.dynamic-ops.com': [
    'sha256/YLh1dUR9y6Kja30RrAn7JKnbQG/uEtLMkBgFF2Fuihg=',
    'sha256/Vjs8r4z+80wjNcr1YKepWQboSIRi63WsWXhIMN+eWys='
  ]
};

// Axios interceptor para verificar certificados
axios.interceptors.request.use((config) => {
  const hostname = new URL(config.baseURL || config.url).hostname;
  const expectedPins = pinnedCertificates[hostname];
  
  if (expectedPins && !verifyPinning(config, expectedPins)) {
    throw new Error('Certificate pinning verification failed');
  }
  
  return config;
});
```

### **WebSocket Security**
```typescript
// Secure WebSocket configuration
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true
  },
  
  // Connection middleware
  use: async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      
      // Verificar se IP mudou
      if (decoded.ipAddress !== socket.request.connection.remoteAddress) {
        throw new Error('IP address mismatch');
      }
      
      socket.userId = decoded.sub;
      socket.sessionId = decoded.sessionId;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  }
});
```

---

## Rate Limiting

### **Multi-Layer Rate Limiting**
```typescript
interface RateLimitConfig {
  windowMs: number;    // Janela de tempo em ms
  max: number;         // Máximo de requests
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

const rateLimitConfigs: Record<string, RateLimitConfig> = {
  // Rate limiting global (por IP)
  global: {
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 1000 // 1000 requests por IP
  },
  
  // Rate limiting por usuário
  user: {
    windowMs: 60 * 1000, // 1 minuto
    max: 100 // 100 requests por usuário
  },
  
  // Rate limiting para endpoints críticos
  quotes: {
    windowMs: 60 * 1000, // 1 minuto  
    max: 20, // 20 cotações por minuto
    skipSuccessfulRequests: false
  },
  
  // Rate limiting para Wooba API
  woobaApi: {
    windowMs: 60 * 1000, // 1 minuto
    max: 50 // 50 requests para Wooba por minuto
  }
};
```

### **Implementação com Redis**
```typescript
class RateLimiter {
  private redis: Redis;
  
  async isAllowed(
    key: string, 
    config: RateLimitConfig
  ): Promise<{ allowed: boolean; remaining: number; resetTime: Date }> {
    
    const now = Date.now();
    const window = Math.floor(now / config.windowMs);
    const redisKey = `rate_limit:${key}:${window}`;
    
    const current = await this.redis.incr(redisKey);
    
    if (current === 1) {
      await this.redis.expire(redisKey, Math.ceil(config.windowMs / 1000));
    }
    
    const allowed = current <= config.max;
    const remaining = Math.max(0, config.max - current);
    const resetTime = new Date((window + 1) * config.windowMs);
    
    return { allowed, remaining, resetTime };
  }
}

// Middleware
export const rateLimit = (configName: string) => {
  const config = rateLimitConfigs[configName];
  const limiter = new RateLimiter();
  
  return async (req: Request, res: Response, next: NextFunction) => {
    const key = req.user?.id || req.ip;
    const result = await limiter.isAllowed(`${configName}:${key}`, config);
    
    res.set({
      'X-RateLimit-Limit': config.max.toString(),
      'X-RateLimit-Remaining': result.remaining.toString(),
      'X-RateLimit-Reset': result.resetTime.toISOString()
    });
    
    if (!result.allowed) {
      return res.status(429).json({
        error: 'Too many requests',
        resetTime: result.resetTime
      });
    }
    
    next();
  };
};
```

---

## Auditoria e Logs

### **Structured Logging**
```typescript
interface SecurityEvent {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
  event: string;
  userId?: string;
  sessionId?: string;
  ipAddress: string;
  userAgent: string;
  details: object;
  riskScore: number; // 1-10
}

class SecurityLogger {
  log(event: SecurityEvent) {
    // Log estruturado para ELK Stack
    console.log(JSON.stringify({
      '@timestamp': event.timestamp,
      level: event.level,
      service: 'dynamic-ops',
      event_type: 'security',
      ...event
    }));
    
    // Alertas críticos via Slack/Teams
    if (event.level === 'CRITICAL') {
      this.sendAlert(event);
    }
  }
  
  private async sendAlert(event: SecurityEvent) {
    await webhook.send({
      text: `🚨 Security Alert: ${event.event}`,
      attachments: [{
        color: 'danger',
        fields: [
          { title: 'User', value: event.userId, short: true },
          { title: 'IP', value: event.ipAddress, short: true },
          { title: 'Risk Score', value: event.riskScore, short: true }
        ]
      }]
    });
  }
}
```

### **Audit Trail**
```typescript
// Middleware para auditoria
export const auditLog = (action: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    // Log da requisição
    securityLogger.log({
      timestamp: new Date().toISOString(),
      level: 'INFO',
      event: `${action}_requested`,
      userId: req.user?.id,
      sessionId: req.sessionId,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: {
        method: req.method,
        url: req.url,
        body: sanitizeLogData(req.body)
      },
      riskScore: 1
    });
    
    // Intercept response
    res.on('finish', () => {
      const processingTime = Date.now() - startTime;
      
      securityLogger.log({
        timestamp: new Date().toISOString(),
        level: res.statusCode >= 400 ? 'WARN' : 'INFO',
        event: `${action}_completed`,
        userId: req.user?.id,
        sessionId: req.sessionId,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        details: {
          statusCode: res.statusCode,
          processingTime,
          contentLength: res.get('content-length')
        },
        riskScore: res.statusCode >= 400 ? 3 : 1
      });
    });
    
    next();
  };
};
```

---

## Proteção de Dados

### **Encryption at Rest**
```typescript
class DataEncryption {
  private readonly algorithm = 'aes-256-gcm';
  private readonly key = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex');
  
  encrypt(data: string): EncryptedData {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(this.algorithm, this.key);
    cipher.setAAD(Buffer.from('dynamic-ops'));
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }
  
  decrypt(encryptedData: EncryptedData): string {
    const decipher = crypto.createDecipher(this.algorithm, this.key);
    decipher.setAAD(Buffer.from('dynamic-ops'));
    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}
```

### **PII Data Handling**
```typescript
interface PIIDataHandler {
  // Campos que contêm PII
  piiFields: string[] = [
    'email', 'name', 'cpf', 'phone', 'address'
  ];
  
  // Mascarar dados sensíveis nos logs
  maskSensitiveData(obj: any): any {
    const masked = { ...obj };
    
    this.piiFields.forEach(field => {
      if (masked[field]) {
        masked[field] = this.maskField(masked[field], field);
      }
    });
    
    return masked;
  }
  
  private maskField(value: string, fieldType: string): string {
    switch (fieldType) {
      case 'email':
        return value.replace(/(.{2}).*(@.*)/, '$1***$2');
      case 'cpf':
        return value.replace(/(\d{3}).*(\d{2})/, '$1.***.***-$2');
      default:
        return '***';
    }
  }
}
```

---

## Compliance e LGPD

### **LGPD Implementation**
```typescript
class LGPDCompliance {
  // Right to be forgotten
  async deleteUserData(userId: string, reason: string): Promise<void> {
    const auditLog = {
      action: 'data_deletion',
      userId,
      reason,
      timestamp: new Date(),
      requestedBy: 'system' // ou userId do admin
    };
    
    // Soft delete em todas as collections
    await Promise.all([
      User.findByIdAndUpdate(userId, { deleted: true, deletedAt: new Date() }),
      Message.updateMany({ userId }, { $set: { content: '[REMOVED]', deleted: true } }),
      Session.updateMany({ userId }, { $set: { deleted: true } }),
      Quote.updateMany({ userId }, { $set: { deleted: true } })
    ]);
    
    // Remover do cache
    await redis.del(`user:${userId}:*`);
    
    // Log da operação
    await AuditLog.create(auditLog);
  }
  
  // Data portability
  async exportUserData(userId: string): Promise<UserDataExport> {
    const [user, messages, sessions, quotes] = await Promise.all([
      User.findById(userId),
      Message.find({ userId }),
      Session.find({ userId }),  
      Quote.find({ userId })
    ]);
    
    return {
      exportDate: new Date(),
      user: user?.toObject(),
      messages: messages.map(m => m.toObject()),
      sessions: sessions.map(s => s.toObject()),
      quotes: quotes.map(q => q.toObject())
    };
  }
}
```

### **Consent Management**
```typescript
interface ConsentRecord {
  userId: string;
  consentType: 'data_processing' | 'cookies' | 'analytics';
  granted: boolean;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  version: string; // Versão dos termos
}

class ConsentManager {
  async recordConsent(consent: ConsentRecord): Promise<void> {
    await Consent.create(consent);
    
    // Atualizar configurações do usuário
    await User.findByIdAndUpdate(consent.userId, {
      [`consents.${consent.consentType}`]: {
        granted: consent.granted,
        timestamp: consent.timestamp,
        version: consent.version
      }
    });
  }
  
  async checkConsent(userId: string, consentType: string): Promise<boolean> {
    const user = await User.findById(userId);
    return user?.consents?.[consentType]?.granted || false;
  }
}
```

---

**Próximo**: [Roadmap do Projeto](../sprints/roadmap.md)