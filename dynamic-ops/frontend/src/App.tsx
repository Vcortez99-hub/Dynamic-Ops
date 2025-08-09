import React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Container, Typography, Box } from '@mui/material';

/* SPRINT 2 - UNCOMMENT TO ACTIVATE FULL CHAT INTERFACE
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { ChatPage } from './pages/ChatPage';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { ProtectedRoute } from './components/ProtectedRoute';
*/

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      {/* SPRINT 1 - Basic Landing Page */}
      <Container maxWidth="lg">
        <Box sx={{ my: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom align="center">
            🤖 Dynamic Ops - Dyna AI
          </Typography>
          <Typography variant="h6" align="center" color="textSecondary" gutterBottom>
            Assistente de IA para Cotações de Viagem
          </Typography>
          
          <Box sx={{ mt: 4, p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
            <Typography variant="h5" gutterBottom>
              ✅ Sprint 1 - Infraestrutura Concluída!
            </Typography>
            <Typography paragraph>
              A infraestrutura base do Dynamic Ops está funcionando:
            </Typography>
            <ul>
              <li>✅ Monorepo estruturado</li>
              <li>✅ Docker Compose configurado</li>
              <li>✅ 4 Microserviços criados</li>
              <li>✅ MongoDB e Redis configurados</li>
              <li>✅ NGINX API Gateway</li>
              <li>✅ Health checks implementados</li>
            </ul>
            
            <Typography variant="h6" sx={{ mt: 2 }}>
              🚀 Sprint 2 Preparada e Comentada:
            </Typography>
            <ul>
              <li>🔄 Interface de chat completa (pronta para ativar)</li>
              <li>🔄 Integração GPT-4o (pronta para ativar)</li>
              <li>🔄 WebSocket real-time (pronto para ativar)</li>
              <li>🔄 Autenticação JWT (pronta para ativar)</li>
            </ul>
            
            <Box sx={{ mt: 2, p: 2, bgcolor: '#e3f2fd', borderRadius: 1 }}>
              <Typography variant="body2">
                💡 <strong>Para ativar Sprint 2:</strong> Execute o comando <code>npm run activate:sprint2</code> 
                depois de testar a Sprint 1!
              </Typography>
            </Box>
          </Box>
        </Box>
      </Container>

      {/* SPRINT 2 - UNCOMMENT TO ACTIVATE FULL APP WITH ROUTING
      <AuthProvider>
        <Router>
          <Container maxWidth="xl" sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route 
                path="/" 
                element={
                  <ProtectedRoute>
                    <SocketProvider>
                      <ChatPage />
                    </SocketProvider>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/chat/:sessionId?" 
                element={
                  <ProtectedRoute>
                    <SocketProvider>
                      <ChatPage />
                    </SocketProvider>
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </Container>
        </Router>
      </AuthProvider>
      */}
    </ThemeProvider>
  );
}

export default App;