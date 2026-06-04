import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import { getAnalytics } from '../api';
import type { AnalyticsResponse } from '../types';

interface Props {
  urlId: number;
  onClose: () => void;
}

export default function AnalyticsModal({ urlId, onClose }: Props) {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getAnalytics(urlId).then(d => {
      setData(d);
      setLoading(false);
    });
  }, [urlId]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>URL Analytics</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {loading ? (
          <div className="modal-loading">Loading...</div>
        ) : data && (
          <div className="modal-body">
            <div className="analytics-grid">
              <div className="analytics-stat">
                <span className="stat-label">Total Clicks</span>
                <span className="stat-value">{data.clickCount}</span>
              </div>
              <div className="analytics-stat">
                <span className="stat-label">Created</span>
                <span className="stat-value">
                  {new Date(data.createdAt).toLocaleDateString('en-US', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                </span>
              </div>
            </div>
            <div className="analytics-url-info">
              <div>
                <span className="url-label">Original URL: </span>
                <a href={data.originalUrl} target="_blank" rel="noreferrer">
                  {data.originalUrl}
                </a>
              </div>
              <div>
                <span className="url-label">Short URL: </span>
                <a href={data.shortUrl} target="_blank" rel="noreferrer">
                  {data.shortUrl}
                </a>
              </div>
            </div>
            <div className="analytics-chart-title">Click History</div>
            {data.clickHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={data.clickHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="clicks"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="no-data">No click history yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}