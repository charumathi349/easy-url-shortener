import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

vi.mock('../api', () => ({
  createUrl: vi.fn(),
  getUrls: vi.fn(),
  getStats: vi.fn(),
}));

import * as api from '../api';

const mockUrlsResponse = {
  urls: [
    {
      id: 1,
      originalUrl: 'https://www.google.com',
      shortUrl: 'http://localhost:8080/abc12',
      shortCode: 'abc12',
      createdAt: '2025-04-01T10:00:00',
      clickCount: 5,
    },
    {
      id: 2,
      originalUrl: 'https://www.github.com',
      shortUrl: 'http://localhost:8080/xyz99',
      shortCode: 'xyz99',
      createdAt: '2025-03-15T08:00:00',
      clickCount: 12,
    },
  ],
  total: 2,
  page: 1,
  per_page: 10,
  total_pages: 1,
};

const mockStats = {
  stats: [{ date: '2025-04-01', clicks: 3, creations: 1 }]
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(api.getUrls).mockResolvedValue(mockUrlsResponse);
  vi.mocked(api.getStats).mockResolvedValue(mockStats);
});

describe('Main Page Rendering', () => {
  it('renders the page title', () => {
    render(<App />);
    expect(screen.getByText('Easy URL Shortener')).toBeInTheDocument();
  });

  it('renders hero heading', () => {
    render(<App />);
    expect(screen.getByText('Simplify your URL')).toBeInTheDocument();
  });

  it('renders URL input field', () => {
    render(<App />);
    expect(screen.getByTestId('url-input')).toBeInTheDocument();
  });

  it('renders Shorten URL button', () => {
    render(<App />);
    expect(screen.getByTestId('shorten-btn')).toBeInTheDocument();
  });
});

describe('Table Rendering', () => {
  it('renders the urls table', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId('urls-table')).toBeInTheDocument();
    });
  });

  it('displays URLs from API', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('https://www.google.com')).toBeInTheDocument();
      expect(screen.getByText('https://www.github.com')).toBeInTheDocument();
    });
  });

  it('displays click counts', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('12')).toBeInTheDocument();
    });
  });
});

describe('URL Validation', () => {
  it('shows error when input is empty', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('shorten-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('url-error')).toBeInTheDocument();
    });
  });

  it('shows error for URL without scheme', async () => {
    render(<App />);
    fireEvent.change(screen.getByTestId('url-input'), {
      target: { value: 'notaurl.com' },
    });
    fireEvent.click(screen.getByTestId('shorten-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('url-error').textContent).toMatch(/http/i);
    });
  });

  it('clears error when user types', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('shorten-btn'));
    await waitFor(() => expect(screen.getByTestId('url-error')).toBeInTheDocument());
    fireEvent.change(screen.getByTestId('url-input'), {
      target: { value: 'https://example.com' },
    });
    await waitFor(() => {
      expect(screen.queryByTestId('url-error')).not.toBeInTheDocument();
    });
  });
});

describe('URL Creation', () => {
  it('calls createUrl and shows result', async () => {
    vi.mocked(api.createUrl).mockResolvedValue({
      id: 3,
      originalUrl: 'https://example.com',
      shortUrl: 'http://localhost:8080/new01',
      shortCode: 'new01',
      createdAt: new Date().toISOString(),
      clickCount: 0,
    });

    render(<App />);
    fireEvent.change(screen.getByTestId('url-input'), {
      target: { value: 'https://example.com' },
    });
    fireEvent.click(screen.getByTestId('shorten-btn'));

    await waitFor(() => {
      expect(api.createUrl).toHaveBeenCalledWith('https://example.com');
      expect(screen.getByTestId('just-created')).toBeInTheDocument();
    });
  });
});