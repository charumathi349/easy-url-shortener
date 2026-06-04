export interface UrlRecord {
  id: number;
  originalUrl: string;
  shortUrl: string;
  shortCode: string;
  createdAt: string;
  clickCount: number;
}

export interface UrlsResponse {
  urls: UrlRecord[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface AnalyticsResponse {
  id: number;
  originalUrl: string;
  shortUrl: string;
  shortCode: string;
  createdAt: string;
  clickCount: number;
  clickHistory: { date: string; clicks: number }[];
}

export interface StatPoint {
  date: string;
  clicks: number;
  creations: number;
}