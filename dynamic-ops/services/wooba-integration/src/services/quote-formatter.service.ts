// SPRINT 3 - Advanced Quote Formatting Service (COMMENTED - READY TO ACTIVATE)

/* SPRINT 3 - UNCOMMENT TO ACTIVATE ADVANCED QUOTE FORMATTING

import { logger } from '../utils/logger';
import { ExtractedParameters, Quote, FlightDetails, HotelDetails, CarDetails } from '@dynamic-ops/shared';

interface FormattingContext {
  requestId: string;
  userId: string;
  sessionId: string;
  locale: string;
  currency: string;
}

interface RichQuoteData {
  quotes: Quote[];
  summary: QuoteSummary;
  filters: AvailableFilters;
  recommendations: string[];
  metadata: {
    totalResults: number;
    searchTime: number;
    cached: boolean;
    currency: string;
    locale: string;
  };
}

interface QuoteSummary {
  cheapest: Quote | null;
  fastest: Quote | null;
  recommended: Quote | null;
  averagePrice: number;
  priceRange: { min: number; max: number };
}

interface AvailableFilters {
  airlines: string[];
  priceRanges: { label: string; min: number; max: number }[];
  timeRanges: { label: string; periods: string[] }[];
  stops: { label: string; count: number }[];
}

export class QuoteFormatter {
  private locale: string = 'pt-BR';
  private currency: string = 'BRL';

  constructor(locale?: string, currency?: string) {
    if (locale) this.locale = locale;
    if (currency) this.currency = currency;
  }

  // Format flight quotes with rich data
  async formatFlightQuotes(
    rawData: any,
    parameters: ExtractedParameters,
    context: any
  ): Promise<RichQuoteData> {
    try {
      logger.info('Formatting flight quotes', {
        requestId: context.requestId,
        quotesCount: rawData.quotes?.length || 0
      });

      // Process and enhance quotes
      const processedQuotes = await this.processFlightQuotes(rawData.quotes || [], parameters);
      
      // Generate summary
      const summary = this.generateFlightSummary(processedQuotes);
      
      // Generate available filters
      const filters = this.generateFlightFilters(processedQuotes);
      
      // Generate recommendations
      const recommendations = this.generateFlightRecommendations(processedQuotes, parameters);

      const result: RichQuoteData = {
        quotes: processedQuotes,
        summary,
        filters,
        recommendations,
        metadata: {
          totalResults: rawData.totalResults || processedQuotes.length,
          searchTime: rawData.searchTime || 0,
          cached: rawData.cached || false,
          currency: this.currency,
          locale: this.locale
        }
      };

      logger.info('Flight quotes formatted successfully', {
        requestId: context.requestId,
        processedCount: processedQuotes.length
      });

      return result;

    } catch (error) {
      logger.error('Error formatting flight quotes:', error);
      throw error;
    }
  }

  // Format hotel quotes with rich data
  async formatHotelQuotes(
    rawData: any,
    parameters: ExtractedParameters,
    context: any
  ): Promise<RichQuoteData> {
    try {
      logger.info('Formatting hotel quotes', {
        requestId: context.requestId,
        quotesCount: rawData.quotes?.length || 0
      });

      const processedQuotes = await this.processHotelQuotes(rawData.quotes || [], parameters);
      const summary = this.generateHotelSummary(processedQuotes);
      const filters = this.generateHotelFilters(processedQuotes);
      const recommendations = this.generateHotelRecommendations(processedQuotes, parameters);

      return {
        quotes: processedQuotes,
        summary,
        filters,
        recommendations,
        metadata: {
          totalResults: rawData.totalResults || processedQuotes.length,
          searchTime: rawData.searchTime || 0,
          cached: rawData.cached || false,
          currency: this.currency,
          locale: this.locale
        }
      };

    } catch (error) {
      logger.error('Error formatting hotel quotes:', error);
      throw error;
    }
  }

  // Format car quotes with rich data
  async formatCarQuotes(
    rawData: any,
    parameters: ExtractedParameters,
    context: any
  ): Promise<RichQuoteData> {
    try {
      logger.info('Formatting car quotes', {
        requestId: context.requestId,
        quotesCount: rawData.quotes?.length || 0
      });

      const processedQuotes = await this.processCarQuotes(rawData.quotes || [], parameters);
      const summary = this.generateCarSummary(processedQuotes);
      const filters = this.generateCarFilters(processedQuotes);
      const recommendations = this.generateCarRecommendations(processedQuotes, parameters);

      return {
        quotes: processedQuotes,
        summary,
        filters,
        recommendations,
        metadata: {
          totalResults: rawData.totalResults || processedQuotes.length,
          searchTime: rawData.searchTime || 0,
          cached: rawData.cached || false,
          currency: this.currency,
          locale: this.locale
        }
      };

    } catch (error) {
      logger.error('Error formatting car quotes:', error);
      throw error;
    }
  }

  // Process and enhance flight quotes
  private async processFlightQuotes(quotes: any[], parameters: ExtractedParameters): Promise<Quote[]> {
    return quotes.map(quote => {
      const flightDetails: FlightDetails = {
        departure: {
          airport: quote.departure?.airport || 'N/A',
          city: quote.departure?.city || parameters.origem || 'N/A',
          time: quote.departure?.time || '00:00',
          date: quote.departure?.date || parameters.dataIda || 'N/A'
        },
        arrival: {
          airport: quote.arrival?.airport || 'N/A',
          city: quote.arrival?.city || parameters.destino || 'N/A',
          time: quote.arrival?.time || '00:00',
          date: quote.arrival?.date || parameters.dataIda || 'N/A'
        },
        duration: quote.duration || this.calculateDuration(quote.departure?.time, quote.arrival?.time),
        stops: quote.stops || 0,
        aircraft: quote.aircraft || 'N/A',
        flightNumber: quote.flightNumber || 'N/A'
      };

      return {
        id: quote.id || `flight-${Date.now()}-${Math.random()}`,
        type: 'flight',
        provider: quote.provider || quote.airline || 'Companhia Aérea',
        price: this.formatPrice(quote.price),
        currency: this.currency,
        details: flightDetails,
        bookingInfo: {
          deadline: quote.deadline || this.generateDeadline(),
          restrictions: quote.restrictions || this.generateFlightRestrictions(),
          refundable: quote.refundable !== false,
          changeable: quote.changeable !== false
        }
      };
    });
  }

  // Process and enhance hotel quotes
  private async processHotelQuotes(quotes: any[], parameters: ExtractedParameters): Promise<Quote[]> {
    return quotes.map(quote => {
      const hotelDetails: HotelDetails = {
        name: quote.name || 'Hotel',
        category: quote.category || quote.stars ? `${quote.stars} estrelas` : 'N/A',
        address: quote.address || 'Endereço não disponível',
        amenities: quote.amenities || this.generateHotelAmenities(),
        roomType: quote.roomType || 'Quarto padrão',
        checkin: parameters.dataIda || 'N/A',
        checkout: parameters.dataVolta || 'N/A',
        nights: this.calculateNights(parameters.dataIda, parameters.dataVolta)
      };

      return {
        id: quote.id || `hotel-${Date.now()}-${Math.random()}`,
        type: 'hotel',
        provider: quote.provider || 'Rede Hoteleira',
        price: this.formatPrice(quote.price),
        currency: this.currency,
        details: hotelDetails,
        bookingInfo: {
          deadline: quote.deadline || this.generateDeadline(),
          restrictions: quote.restrictions || this.generateHotelRestrictions(),
          refundable: quote.refundable !== false,
          changeable: quote.changeable !== false
        }
      };
    });
  }

  // Process and enhance car quotes
  private async processCarQuotes(quotes: any[], parameters: ExtractedParameters): Promise<Quote[]> {
    return quotes.map(quote => {
      const carDetails: CarDetails = {
        category: quote.category || 'Econômico',
        model: quote.model || 'Modelo padrão',
        transmission: quote.transmission || 'manual',
        airConditioning: quote.airConditioning !== false,
        pickupLocation: quote.pickupLocation || parameters.destino || 'Local de retirada',
        returnLocation: quote.returnLocation || parameters.destino || 'Local de devolução',
        pickupDate: parameters.dataIda || 'N/A',
        returnDate: parameters.dataVolta || 'N/A'
      };

      return {
        id: quote.id || `car-${Date.now()}-${Math.random()}`,
        type: 'car',
        provider: quote.provider || 'Locadora',
        price: this.formatPrice(quote.price),
        currency: this.currency,
        details: carDetails,
        bookingInfo: {
          deadline: quote.deadline || this.generateDeadline(),
          restrictions: quote.restrictions || this.generateCarRestrictions(),
          refundable: quote.refundable !== false,
          changeable: quote.changeable !== false
        }
      };
    });
  }

  // Generate flight summary
  private generateFlightSummary(quotes: Quote[]): QuoteSummary {
    if (quotes.length === 0) {
      return {
        cheapest: null,
        fastest: null,
        recommended: null,
        averagePrice: 0,
        priceRange: { min: 0, max: 0 }
      };
    }

    const prices = quotes.map(q => q.price);
    const cheapest = quotes.reduce((prev, curr) => prev.price < curr.price ? prev : curr);
    
    // Find fastest (least duration for flights)
    const fastest = quotes.reduce((prev, curr) => {
      const prevDuration = this.parseDuration((prev.details as FlightDetails).duration);
      const currDuration = this.parseDuration((curr.details as FlightDetails).duration);
      return prevDuration < currDuration ? prev : curr;
    });

    // Recommended is a balance of price and convenience
    const recommended = this.calculateRecommended(quotes);

    return {
      cheapest,
      fastest,
      recommended,
      averagePrice: prices.reduce((a, b) => a + b, 0) / prices.length,
      priceRange: { min: Math.min(...prices), max: Math.max(...prices) }
    };
  }

  // Generate flight filters
  private generateFlightFilters(quotes: Quote[]): AvailableFilters {
    const airlines = [...new Set(quotes.map(q => q.provider))];
    const prices = quotes.map(q => q.price);
    
    return {
      airlines: airlines,
      priceRanges: [
        { label: 'Até R$ 500', min: 0, max: 500 },
        { label: 'R$ 500 - R$ 1000', min: 500, max: 1000 },
        { label: 'R$ 1000 - R$ 2000', min: 1000, max: 2000 },
        { label: 'Acima de R$ 2000', min: 2000, max: Infinity }
      ],
      timeRanges: [
        { label: 'Manhã', periods: ['06:00-12:00'] },
        { label: 'Tarde', periods: ['12:00-18:00'] },
        { label: 'Noite', periods: ['18:00-24:00'] },
        { label: 'Madrugada', periods: ['00:00-06:00'] }
      ],
      stops: [
        { label: 'Direto', count: 0 },
        { label: '1 parada', count: 1 },
        { label: '2+ paradas', count: 2 }
      ]
    };
  }

  // Generate flight recommendations
  private generateFlightRecommendations(quotes: Quote[], parameters: ExtractedParameters): string[] {
    const recommendations: string[] = [];

    if (quotes.length === 0) {
      recommendations.push('Nenhuma cotação encontrada. Tente ajustar os parâmetros de busca.');
      return recommendations;
    }

    const cheapest = quotes.reduce((prev, curr) => prev.price < curr.price ? prev : curr);
    recommendations.push(`Melhor preço: ${cheapest.provider} por ${this.formatCurrency(cheapest.price)}`);

    // Check for direct flights
    const directFlights = quotes.filter(q => (q.details as FlightDetails).stops === 0);
    if (directFlights.length > 0) {
      recommendations.push(`${directFlights.length} voo(s) direto(s) disponível(is)`);
    }

    // Time-based recommendations
    if (parameters.horario === 'manha') {
      const morningFlights = quotes.filter(q => {
        const time = (q.details as FlightDetails).departure.time;
        const hour = parseInt(time.split(':')[0]);
        return hour >= 6 && hour < 12;
      });
      if (morningFlights.length > 0) {
        recommendations.push(`${morningFlights.length} voo(s) na manhã`);
      }
    }

    return recommendations;
  }

  // Similar methods for hotel and car summaries/filters/recommendations would be here...
  private generateHotelSummary(quotes: Quote[]): QuoteSummary {
    // Implementation similar to flight summary but adapted for hotels
    return this.generateFlightSummary(quotes); // Placeholder
  }

  private generateHotelFilters(quotes: Quote[]): AvailableFilters {
    // Implementation for hotel-specific filters
    return this.generateFlightFilters(quotes); // Placeholder
  }

  private generateHotelRecommendations(quotes: Quote[], parameters: ExtractedParameters): string[] {
    // Implementation for hotel recommendations
    return ['Implementação específica para hotéis'];
  }

  private generateCarSummary(quotes: Quote[]): QuoteSummary {
    // Implementation for car summary
    return this.generateFlightSummary(quotes); // Placeholder
  }

  private generateCarFilters(quotes: Quote[]): AvailableFilters {
    // Implementation for car filters
    return this.generateFlightFilters(quotes); // Placeholder
  }

  private generateCarRecommendations(quotes: Quote[], parameters: ExtractedParameters): string[] {
    // Implementation for car recommendations
    return ['Implementação específica para carros'];
  }

  // Utility methods
  private formatPrice(price: number): number {
    return Math.round(price * 100) / 100;
  }

  private formatCurrency(price: number): string {
    return new Intl.NumberFormat(this.locale, {
      style: 'currency',
      currency: this.currency
    }).format(price);
  }

  private calculateDuration(departureTime: string, arrivalTime: string): string {
    // Simple duration calculation - can be enhanced
    if (!departureTime || !arrivalTime) return 'N/A';
    
    const [depHours, depMinutes] = departureTime.split(':').map(Number);
    const [arrHours, arrMinutes] = arrivalTime.split(':').map(Number);
    
    let totalMinutes = (arrHours * 60 + arrMinutes) - (depHours * 60 + depMinutes);
    if (totalMinutes < 0) totalMinutes += 24 * 60; // Next day
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    return `${hours}h${minutes.toString().padStart(2, '0')}m`;
  }

  private parseDuration(duration: string): number {
    // Convert duration string to minutes for comparison
    const match = duration.match(/(\d+)h(\d+)m/);
    if (!match) return 0;
    
    return parseInt(match[1]) * 60 + parseInt(match[2]);
  }

  private calculateNights(checkin?: string, checkout?: string): number {
    if (!checkin || !checkout) return 1;
    
    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);
    const diffTime = checkoutDate.getTime() - checkinDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(1, diffDays);
  }

  private generateDeadline(): string {
    // Generate a deadline (typically 24-48 hours from now)
    const deadline = new Date();
    deadline.setHours(deadline.getHours() + 24);
    return deadline.toISOString();
  }

  private generateFlightRestrictions(): string[] {
    return [
      'Tarifa promocional - não reembolsável',
      'Alterações sujeitas a taxas',
      'Sujeito a disponibilidade'
    ];
  }

  private generateHotelRestrictions(): string[] {
    return [
      'Cancelamento até 24h antes',
      'Check-in após 14:00',
      'Check-out até 12:00'
    ];
  }

  private generateCarRestrictions(): string[] {
    return [
      'Idade mínima: 21 anos',
      'Cartão de crédito obrigatório',
      'CNH válida obrigatória'
    ];
  }

  private generateHotelAmenities(): string[] {
    return [
      'Wi-Fi gratuito',
      'Ar condicionado',
      'TV a cabo',
      'Frigobar'
    ];
  }

  private calculateRecommended(quotes: Quote[]): Quote {
    // Simple recommendation algorithm - can be enhanced with ML
    const scores = quotes.map(quote => {
      let score = 0;
      
      // Price score (lower price = higher score)
      const maxPrice = Math.max(...quotes.map(q => q.price));
      const minPrice = Math.min(...quotes.map(q => q.price));
      const priceScore = 1 - (quote.price - minPrice) / (maxPrice - minPrice);
      score += priceScore * 0.4;
      
      // For flights, consider stops (direct flights get higher score)
      if (quote.type === 'flight') {
        const stops = (quote.details as FlightDetails).stops;
        score += stops === 0 ? 0.3 : 0.1;
      }
      
      // Provider reputation (simplified)
      const reputableProviders = ['Gol', 'Latam', 'Azul', 'TAP'];
      if (reputableProviders.includes(quote.provider)) {
        score += 0.2;
      }
      
      // Booking flexibility
      if (quote.bookingInfo.refundable) score += 0.1;
      
      return { quote, score };
    });
    
    return scores.reduce((prev, curr) => prev.score > curr.score ? prev : curr).quote;
  }
}

*/

// SPRINT 1/2 - Placeholder export
export class QuoteFormatter {
  constructor() {
    // Placeholder for Sprint 1/2
  }

  async formatFlightQuotes(): Promise<any> {
    return {
      message: 'Quote formatter ready - Sprint 3 implementation commented and ready to activate'
    };
  }
}