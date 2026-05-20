// API 요청/응답 타입 정의

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: { code: string; message: string };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

// --- Domain Types ---

export interface User {
  id: number;
  tossUserKey: number;
  name: string | null;
  phone: string | null;
  role: 'user' | 'admin';
  defaultCategoryId: number | null;
  createdAt: string;
}

export interface Stock {
  id: number;
  symbol: string;
  market: 'KR' | 'US';
  name: string;
  currency: 'KRW' | 'USD';
}

export interface Lot {
  id: number;
  userId: number;
  stockId: number;
  stock?: Stock;
  initialQuantity: string;
  remainingQuantity: string;
  purchasePrice: string;
  purchasedAt: string;
  exchangeRateAtPurchase: string | null;
  categoryId: number | null;
  source: 'APP' | 'EXTERNAL' | 'AUTO_BUY';
  memo: string | null;
  needsReview: boolean;
  deletedAt: string | null;
  createdAt: string;
}

export interface Order {
  id: number;
  userId: number;
  stockId: number;
  tossOrderId: string | null;
  orderType: 'LIMIT' | 'MARKET';
  side: 'BUY' | 'SELL';
  quantity: string;
  price: string | null;
  status: 'REQUESTING' | 'PENDING' | 'PARTIAL' | 'FILLED' | 'FAILED' | 'CANCELLED';
  filledQuantity: string;
  avgFillPrice: string | null;
  lotId: number | null;
  idempotencyKey: string;
  source: 'APP' | 'EXTERNAL' | 'AUTO_BUY';
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PositionRule {
  id: number;
  lotId: number;
  sourceCategoryRuleId: number | null;
  targetProfitRate: string;
  sellRatio: string;
  orderIndex: number;
  isExecuted: boolean;
  executedAt: string | null;
}

export interface Category {
  id: number;
  userId: number;
  name: string;
  createdAt: string;
  rules?: CategoryRule[];
}

export interface CategoryRule {
  id: number;
  categoryId: number;
  targetProfitRate: string;
  sellRatio: string;
  orderIndex: number;
}

export interface WatchlistItem {
  id: number;
  userId: number;
  stockId: number;
  stock?: Stock;
  currentPrice?: string;
  changeRate?: string;
  createdAt: string;
}

export interface PriceAlert {
  id: number;
  userId: number;
  stockId: number;
  stock?: Stock;
  alertType: 'ABOVE' | 'BELOW' | 'PROFIT_RATE';
  targetValue: string;
  isTriggered: boolean;
  isActive: boolean;
  triggeredAt: string | null;
  createdAt: string;
}

export interface Notification {
  id: number;
  userId: number;
  type: 'TRADE_BUY' | 'TRADE_SELL' | 'PRICE_ALERT' | 'SYNC_DISCREPANCY';
  title: string;
  body: string | null;
  metadata: Record<string, unknown> | null;
  isRead: boolean;
  createdAt: string;
}

export interface PortfolioSummary {
  totalInvestment: string;
  totalEvaluation: string;
  totalReturnRate: string;
  todayPnl: string;
  todayPnlRate: string;
  realizedPnl: string;
  unrealizedPnl: string;
}

export interface ExchangeRate {
  id: number;
  date: string;
  usdToKrw: string;
  createdAt: string;
}
