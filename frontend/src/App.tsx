import { useState, useEffect, useCallback } from 'react';
import {
  AreaChart, Area, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import { createUrl, getUrls, getStats } from './api';
import type { UrlsResponse, StatPoint } from './types';
import AnalyticsModal from './components/AnalyticsModal';
import './App.css';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
}

function shortLabel(date: string) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

export default function App() {
  const [inputUrl, setInputUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justCreated, setJustCreated] = useState<string | null>(null);
  const [urlsData, setUrlsData] = useState<UrlsResponse | null>(null);
  const [stats, setStats] = useState<StatPoint[]>([]);
  const [page, setPage] = useState(1);
  const [analyticsId, setAnalyticsId] = useState<number | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const loadUrls = useCallback((p: number) => {
    getUrls(p).then(setUrlsData);
  }, []);

  useEffect(() => { loadUrls(page); }, [page, loadUrls]);
  useEffect(() => { getStats().then(d => setStats(d.stats)); }, []);

  const handleShorten = async () => {
    setUrlError('');
    const url = inputUrl.trim();
    if (!url) { setUrlError('Please enter a URL.'); return; }
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setUrlError('URL must start with http:// or https://');
      return;
    }
    setSubmitting(true);
    try {
      const result = await createUrl(url);
      setJustCreated(result.shortUrl);
      setInputUrl('');
      loadUrls(1);
      setPage(1);
      getStats().then(d => setStats(d.stats));
    } catch {
      setUrlError('Failed to shorten URL. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  const totalPages = urlsData?.total_pages ?? 1;

  const chartData = stats.map(s => ({
    ...s,
    label: shortLabel(s.date),
  }));

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <h1 className="header-title">Easy URL Shortener</h1>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <h2 className="hero-heading">Simplify your URL</h2>
        <div className="hero-input-row">
          <input
            className="hero-input"
            type="text"
            placeholder="Enter your original URL eg. http://demos.nelliwinne.net/URLShortener/"
            value={inputUrl}
            onChange={e => { setInputUrl(e.target.value); setUrlError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleShorten()}
            data-testid="url-input"
          />
          <button
            className="hero-btn"
            onClick={handleShorten}
            disabled={submitting}
            data-testid="shorten-btn"
          >
            🔗 {submitting ? 'Shortening...' : 'Shorten URL'}
          </button>
        </div>
        {urlError && (
          <p className="hero-error" data-testid="url-error">{urlError}</p>
        )}
        {!urlError && (
          <p className="hero-hint">All the Shorted URL and their analytics are public...</p>
        )}
        {justCreated && (
          <div className="just-created" data-testid="just-created">
            ✅ Shortened!{' '}
            <a href={justCreated} target="_blank" rel="noreferrer">{justCreated}</a>
            <button
              className="copy-inline-btn"
              onClick={() => handleCopy(justCreated)}
            >
              {copied === justCreated ? 'Copied!' : 'Copy'}
            </button>
          </div>
        )}
      </section>

      {/* Main */}
      <main className="main-content">

        {/* Table */}
        <section className="table-section">
          <h3 className="section-title">Recent URLs</h3>
          <div className="table-wrapper">
            <table className="urls-table" data-testid="urls-table">
              <thead>
                <tr>
                  <th>Original URL</th>
                  <th>Short URL</th>
                  <th></th>
                  <th>Created on</th>
                  <th>Clicks</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {urlsData?.urls.map(row => (
                  <tr key={row.id}>
                    <td className="original-url-cell">
                      <a href={row.originalUrl} target="_blank"
                        rel="noreferrer" title={row.originalUrl}>
                        {row.originalUrl}
                      </a>
                    </td>
                    <td className="short-url-cell">
                      <a href={row.shortUrl} target="_blank" rel="noreferrer">
                        🔗 {row.shortUrl}
                      </a>
                    </td>
                    <td className="action-cell">
                      <button
                        className="icon-btn copy-btn"
                        title="Copy"
                        onClick={() => handleCopy(row.shortUrl)}
                      >
                        {copied === row.shortUrl ? '✅' : '📋'}
                      </button>
                      <button
                        className="icon-btn share-btn"
                        title="Open"
                        onClick={() => window.open(row.shortUrl, '_blank')}
                      >
                        ↗
                      </button>
                    </td>
                    <td className="date-cell">{formatDate(row.createdAt)}</td>
                    <td className="clicks-cell">{row.clickCount}</td>
                    <td className="analytics-cell">
                      <button
                        className="analytics-btn"
                        onClick={() => setAnalyticsId(row.id)}
                        data-testid={`analytics-btn-${row.id}`}
                      >
                        📊 Analytics
                      </button>
                    </td>
                  </tr>
                ))}
                {(!urlsData || urlsData.urls.length === 0) && (
                  <tr>
                    <td colSpan={6} className="empty-row">
                      No URLs yet. Shorten your first one above!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination" data-testid="pagination">
              <button
                className="page-btn nav-btn"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >‹</button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`page-btn${page === p ? ' active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {String(p).padStart(2, '0')}
                </button>
              ))}
              <button
                className="page-btn nav-btn"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >›</button>
            </div>
          )}
        </section>

        {/* Statistics */}
        <section className="stats-section">
          <div className="stats-box-title">Statistics</div>
          <div className="stats-chart-title">Recent Statistics of Click Counts</div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="clickGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5bc4c4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#5bc4c4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend
                  formatter={(value: string) =>
                    value === 'clicks' ? 'URL Clicks' : 'URL Creations'}
                />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  name="clicks"
                  stroke="#5bc4c4"
                  strokeWidth={2}
                  fill="url(#clickGrad)"
                  dot={{ r: 3, fill: '#5bc4c4' }}
                />
                <Bar
                  dataKey="creations"
                  name="creations"
                  fill="#3b82f6"
                  barSize={18}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data">No statistics yet.</p>
          )}
        </section>
      </main>

      {/* Analytics Modal */}
      {analyticsId !== null && (
        <AnalyticsModal
          urlId={analyticsId}
          onClose={() => setAnalyticsId(null)}
        />
      )}
    </div>
  );
}