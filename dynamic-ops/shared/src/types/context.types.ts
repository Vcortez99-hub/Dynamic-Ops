import { IntentType, ExtractedParameters } from './message.types';
import { Quote } from './quote.types';

export interface ConversationContext {
  _id: string;
  sessionId: string;
  userId: string;
  currentIntent?: IntentType;
  activeParameters: ExtractedParameters;
  quotesHistory: QuoteHistoryItem[];
  conversationFlow: FlowStep[];
  status: 'active' | 'waiting' | 'completed';
  lastActivity: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuoteHistoryItem {
  quoteId: string;
  timestamp: Date;
  parameters: ExtractedParameters;
  resultCount: number;
}

export interface FlowStep {
  step: number;
  intent: IntentType;
  parameters: ExtractedParameters;
  result?: any;
  timestamp: Date;
}

export interface UpdateContextRequest {
  currentIntent?: IntentType;
  activeParameters?: ExtractedParameters;
  status?: 'active' | 'waiting' | 'completed';
}

export interface AddParametersRequest {
  parameters: ExtractedParameters;
  merge: boolean;
}