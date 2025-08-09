export type QuoteType = 'flight' | 'hotel' | 'car';
export type TarifaType = 'net' | 'comissionada' | 'publica';
export type QuoteStatus = 'success' | 'error' | 'processing' | 'no_results';

export interface ExtractedParameters {
  origem?: string;
  destino?: string;
  dataIda?: string;
  dataVolta?: string;
  tipoTarifa?: TarifaType;
  tipoViagem?: 'ida' | 'ida_volta';
  passageiros?: number;
  cliente?: string;
  preferencias?: string[];
  ordenacao?: 'preco_crescente' | 'preco_decrescente' | 'horario' | 'duracao';
  companhia?: string;
  horario?: 'manha' | 'tarde' | 'noite' | 'madrugada';
}

export interface FlightDetails {
  departure: {
    airport: string;
    city: string;
    time: string;
    date: string;
  };
  arrival: {
    airport: string;
    city: string;
    time: string;
    date: string;
  };
  duration: string;
  stops: number;
  aircraft: string;
  flightNumber: string;
}

export interface HotelDetails {
  name: string;
  category: string;
  address: string;
  amenities: string[];
  roomType: string;
  checkin: string;
  checkout: string;
  nights: number;
}

export interface CarDetails {
  category: string;
  model: string;
  transmission: 'manual' | 'automatic';
  airConditioning: boolean;
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  returnDate: string;
}

export interface Quote {
  id: string;
  type: QuoteType;
  provider: string;
  price: number;
  currency: string;
  details: FlightDetails | HotelDetails | CarDetails;
  bookingInfo: {
    deadline: string;
    restrictions: string[];
    refundable: boolean;
    changeable: boolean;
  };
}

export interface WoobaQuoteRequest {
  type: QuoteType;
  parameters: ExtractedParameters;
  sessionId: string;
  userId: string;
}

export interface WoobaQuoteResponse {
  quoteId: string;
  status: QuoteStatus;
  quotes: Quote[];
  metadata: {
    searchTime: number;
    totalResults: number;
    currency: string;
    cached: boolean;
  };
  error?: string;
}

export interface QuoteDocument {
  _id: string;
  quoteId: string;
  sessionId: string;
  userId: string;
  requestId: string;
  type: QuoteType;
  status: QuoteStatus;
  searchParameters: ExtractedParameters;
  results: Quote[];
  searchTime: number;
  totalResults: number;
  cached: boolean;
  cacheExpiry: Date;
  createdAt: Date;
  updatedAt: Date;
}