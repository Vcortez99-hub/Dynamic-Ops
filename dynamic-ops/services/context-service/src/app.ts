import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createHealthCheck } from '@dynamic-ops/shared';

const app = express();
const PORT = process.env.PORT || 3004;
const SERVICE_NAME = 'context-service';

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', createHealthCheck(SERVICE_NAME));

// Mock context endpoints for Sprint 1
app.get('/api/context/sessions/:sessionId', (req, res) => {
  res.json({
    sessionId: req.params.sessionId,
    currentIntent: null,
    activeParameters: {},
    message: 'Context service ready - full implementation in Sprint 4'
  });
});

app.listen(PORT, () => {
  console.log(`🧠 Context Service running on port ${PORT}`);
});