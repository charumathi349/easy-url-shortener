import axios from 'axios';
import type { AnalyticsResponse, StatPoint, UrlRecord, UrlsResponse } from './types';

const BASE = '';

export const createUrl = (originalUrl: string): Promise<UrlRecord> =>
  axios.post(`${BASE}/api/urls`, { originalUrl }).then(r => r.data);

export const getUrls = (page: number = 1): Promise<UrlsResponse> =>
  axios.get(`${BASE}/api/urls`, { params: { page } }).then(r => r.data);

export const getAnalytics = (id: number): Promise<AnalyticsResponse> =>
  axios.get(`${BASE}/api/urls/${id}/analytics`).then(r => r.data);

export const getStats = (): Promise<{ stats: StatPoint[] }> =>
  axios.get(`${BASE}/api/stats`).then(r => r.data);