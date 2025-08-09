export type MessageType = 'user' | 'assistant' | 'system';
export type IntentType = 
  | 'cotacao_viagem'
  | 'refinamento'
  | 'informacao_geral'
  | 'fora_de_escopo';

export interface Message {
  _id: string;
  messageId: string;
  sessionId: string;
  userId: string;
  content: string;
  type: MessageType;
  intent?: IntentType;
  processingTime?: number;
  source?: 'wooba' | 'openai' | 'system';
  metadata?: {
    parameters?: Record<string, any>;
    quotesCount?: number;
    cached?: boolean;
    errors?: string[];
  };
  timestamp: Date;
}

export interface MessageInput {
  content: string;
  sessionId: string;
  type?: MessageType;
}

export interface MessageOutput {
  messageId: string;
  content: string;
  type: MessageType;
  intent?: IntentType;
  timestamp: Date;
  metadata?: {
    parameters?: Record<string, any>;
    quotesCount?: number;
    processingTime?: number;
    source?: string;
  };
}

export interface TypingIndicator {
  sessionId: string;
  userId: string;
  isTyping: boolean;
}