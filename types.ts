
export enum TradeCategory {
  PROCEED = 'PROCEED',
  OBSERVE = 'OBSERVE',
  AVOID = 'AVOID'
}

export interface TradePlan {
  action: 'BUY' | 'SELL' | 'WAIT';
  confidenceScore: number;
  entryPoint: string;
  stopLoss: string;
  takeProfit: string;
  logic: string[];
  safetyWarning: string;
  category: TradeCategory;
  asset: string;
  timeframe: string;
  currentPrice: string;
  marketStructure: 'Bullish' | 'Bearish' | 'Side-ways';
  supportLevels: string[];
  resistanceLevels: string[];
  sentiment: 'Positive' | 'Negative' | 'Neutral';
  sentimentSummary: string;
  translationMM: {
    action: string;
    logic: string[];
    safetyWarning: string;
    sentimentSummary: string;
    asset: string;
    marketStructure: string;
  };
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  plan: TradePlan;
}

export interface TradingTask {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO string (YYYY-MM-DD)
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
}

export interface TradeAlert {
  id: string;
  asset: string;
  priceTarget: string;
  condition: 'ABOVE' | 'BELOW' | 'CROSSING';
  status: 'ACTIVE' | 'TRIGGERED';
  createdAt: number;
  note?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 image data
  thinking?: string;
  sources?: { web?: { uri: string; title: string } }[];
}

export enum Tab {
  CHART = 'CHART',
  CHAT = 'CHAT',
  ALERTS = 'ALERTS',
  LIVE = 'LIVE',
  TOOLS = 'TOOLS',
  HISTORY = 'HISTORY',
  CALENDAR = 'CALENDAR'
}
