// SPRINT 2 - Chat Page Component (COMMENTED - READY TO ACTIVATE)

/* SPRINT 2 - UNCOMMENT TO ACTIVATE FULL CHAT INTERFACE

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Paper,
  TextField,
  Button,
  List,
  ListItem,
  Avatar,
  Divider,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  History as HistoryIcon
} from '@mui/icons-material';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { MessageType } from '@dynamic-ops/shared';

interface Message {
  id: string;
  content: string;
  type: MessageType;
  timestamp: Date;
  intent?: string;
  processing?: boolean;
}

export const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { socket, isConnected } = useSocket();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (socket) {
      // Listen for incoming messages
      socket.on('message', (message: Message) => {
        setMessages(prev => [...prev, message]);
        setIsLoading(false);
        scrollToBottom();
      });

      // Listen for typing indicators
      socket.on('typing', (data: any) => {
        // Handle typing indicators
        console.log('User typing:', data);
      });

      // Listen for errors
      socket.on('error', (error: any) => {
        console.error('Socket error:', error);
        setIsLoading(false);
      });

      return () => {
        socket.off('message');
        socket.off('typing');
        socket.off('error');
      };
    }
  }, [socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !socket || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      type: 'user',
      timestamp: new Date()
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Send to server via WebSocket
    socket.emit('message', {
      content: inputMessage,
      sessionId: sessionId,
      type: 'user'
    });

    setInputMessage('');
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const getMessageIcon = (type: MessageType) => {
    return type === 'user' ? (
      <Avatar sx={{ bgcolor: 'primary.main' }}>
        <PersonIcon />
      </Avatar>
    ) : (
      <Avatar sx={{ bgcolor: 'secondary.main' }}>
        <BotIcon />
      </Avatar>
    );
  };

  const getMessageAlignment = (type: MessageType) => {
    return type === 'user' ? 'flex-end' : 'flex-start';
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {// Header 
      <AppBar position="static" elevation={1}>
        <Toolbar>
          <BotIcon sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Dyna AI - Assistente de Cotações
          </Typography>
          <Chip 
            label={isConnected ? 'Online' : 'Offline'} 
            color={isConnected ? 'success' : 'error'}
            size="small"
            sx={{ mr: 2 }}
          />
          <Typography variant="body2" sx={{ mr: 2 }}>
            {user?.name}
          </Typography>
          <IconButton color="inherit" onClick={() => {}}>
            <HistoryIcon />
          </IconButton>
          <IconButton color="inherit" onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {// Messages Area 
      <Box sx={{ 
        flexGrow: 1, 
        overflow: 'auto', 
        p: 2,
        backgroundColor: '#f5f5f5'
      }}>
        {messages.length === 0 ? (
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            height: '100%',
            opacity: 0.6
          }}>
            <BotIcon sx={{ fontSize: 80, mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Olá, {user?.name}!
            </Typography>
            <Typography variant="body1" align="center">
              Sou a Dyna, sua assistente de cotações de viagem.<br/>
              Como posso ajudá-lo hoje?
            </Typography>
          </Box>
        ) : (
          <List sx={{ pb: 0 }}>
            {messages.map((message) => (
              <ListItem
                key={message.id}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: getMessageAlignment(message.type),
                  mb: 2
                }}
              >
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'flex-start',
                  maxWidth: '70%',
                  flexDirection: message.type === 'user' ? 'row-reverse' : 'row'
                }}>
                  {getMessageIcon(message.type)}
                  <Paper 
                    elevation={1}
                    sx={{ 
                      p: 2, 
                      mx: 1,
                      backgroundColor: message.type === 'user' ? 'primary.main' : 'white',
                      color: message.type === 'user' ? 'white' : 'text.primary'
                    }}
                  >
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                      {message.content}
                    </Typography>
                    {message.intent && (
                      <Chip 
                        label={message.intent}
                        size="small" 
                        sx={{ mt: 1 }}
                      />
                    )}
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        display: 'block', 
                        mt: 1, 
                        opacity: 0.7 
                      }}
                    >
                      {message.timestamp.toLocaleTimeString()}
                    </Typography>
                  </Paper>
                </Box>
              </ListItem>
            ))}
            {isLoading && (
              <ListItem sx={{ justifyContent: 'flex-start' }}>
                <Avatar sx={{ bgcolor: 'secondary.main', mr: 1 }}>
                  <BotIcon />
                </Avatar>
                <Paper elevation={1} sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CircularProgress size={20} sx={{ mr: 2 }} />
                    <Typography variant="body2">
                      Processando sua solicitação...
                    </Typography>
                  </Box>
                </Paper>
              </ListItem>
            )}
          </List>
        )}
        <div ref={messagesEndRef} />
      </Box>

      <Divider />

      {// Input Area 
      <Paper 
        elevation={3} 
        sx={{ 
          p: 2,
          backgroundColor: 'white'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder={
              isConnected 
                ? "Digite sua mensagem... (Ex: 'Preciso de passagens para Rio dia 15/09')"
                : "Conectando..."
            }
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!isConnected || isLoading}
            variant="outlined"
            size="small"
          />
          <Button
            variant="contained"
            endIcon={<SendIcon />}
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || !isConnected || isLoading}
            sx={{ minWidth: 100 }}
          >
            Enviar
          </Button>
        </Box>
        
        <Typography variant="caption" sx={{ display: 'block', mt: 1, opacity: 0.6 }}>
          💡 Dica: Seja específico sobre origem, destino e datas para melhores resultados
        </Typography>
      </Paper>
    </Box>
  );
};

*/

// SPRINT 1 - Placeholder component
import React from 'react';
import { Typography, Box } from '@mui/material';

export const ChatPage: React.FC = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4">
        🚧 Chat Interface - Sprint 2
      </Typography>
      <Typography>
        Interface de chat completa pronta para ser ativada!
      </Typography>
    </Box>
  );
};