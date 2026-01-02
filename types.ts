
export enum Bias {
  BULLISH = 'BULLISH',
  BEARISH = 'BEARISH',
  NEUTRAL = 'NEUTRAL'
}

export interface BrokerConfig {
  provider: 'METATRADER 5' | 'METATRADER 4' | 'BINANCE' | 'OFF';
  apiKey: string;
  apiSecret: string;
  isAutoTradeEnabled: boolean;
  trailingStopEnabled: boolean;
  trailingDistancePips: number;
  spreadCompensationPips: number;
  webhookUrl?: string;
}

export interface TradePlan {
  id: string;
  timestamp: number;
  pair: string;
  bias: Bias;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  takeProfit2?: number;
  takeProfit3?: number;
  riskReward: number;
  confidenceScore: number;
  marketStructure: string;
  reasoning: string[];
  imageUrl?: string;
  status: 'ACTIVE' | 'WON' | 'LOST' | 'PENDING' | 'CLOSED';
  riskMetrics?: {
    recommendedLot: number;
    setupGrade: string;
  };
  killzone?: string;
}

export interface JournalEntry extends TradePlan {}

/**
 * Added EconomicEvent interface to support Calendar components
 */
export interface EconomicEvent {
  id: string;
  time: string;
  currency: string;
  event: string;
  impact: 'LOW' | 'MEDIUM' | 'HIGH';
  previous: string;
  forecast: string;
}
