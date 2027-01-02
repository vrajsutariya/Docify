import axios from 'axios';
import { markServerReady } from './serverWakeup';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000, // 120s default timeout for heavy AI document operations
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isTransientColdStartError = (error) => {
  const status = error?.response?.status;
  return (
    error?.code === 'ERR_NETWORK' ||
    error?.code === 'ECONNABORTED' ||
    error?.message === 'Network Error' ||
    status === 502 ||
    status === 503 ||
    status === 504
  );
};

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('docify_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for consistent response formatting, cold-start auto-retry & error handling
api.interceptors.response.use(
  (response) => {
    markServerReady();
    return response.data;
  },
  async (error) => {
    const config = error.config || {};
    const requestUrl = config.url || '';
    const isAuthRequest = requestUrl.includes('/auth/');
    const isHealthRequest = requestUrl.includes('/health');

    // Automatically retry transient Render cold-start failures on auth requests
    if (isAuthRequest && !isHealthRequest && isTransientColdStartError(error)) {
      const maxRetries = 4;
      const retryCount = config._coldStartRetryCount || 0;
      if (retryCount < maxRetries) {
        config._coldStartRetryCount = retryCount + 1;
        const backoffMs = 3000 + retryCount * 2000; // 3s, 5s, 7s, 9s
        await sleep(backoffMs);
        return api.request(config);
      }
    }

    // If response is a Blob containing error JSON, parse it
    let serverMessage = error.response?.data?.message;
    if (!serverMessage && error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const parsed = JSON.parse(text);
        serverMessage = parsed.message;
      } catch (_) {}
    }

    // If 401 Unauthorized occurs on protected routes (not login/register)
    if (error.response?.status === 401) {
      const isAuthEndpoint =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register') ||
        requestUrl.includes('/auth/guest');

      const token = localStorage.getItem('docify_token');
      const isGuestToken = token?.startsWith('guest_demo_token');

      if (!isAuthEndpoint && !isGuestToken) {
        localStorage.removeItem('docify_token');
        localStorage.removeItem('docify_user');
      }
    }

    let message = serverMessage || error.message || 'An unexpected error occurred.';
    const isDocumentRequest =
      requestUrl.includes('/documents') ||
      requestUrl.includes('/ocr') ||
      requestUrl.includes('/tools') ||
      requestUrl.includes('/data');

    if (error.code === 'ECONNABORTED' || (error.message && error.message.toLowerCase().includes('timeout'))) {
      if (isAuthRequest) {
        message = 'Server is waking up. Please wait a few seconds and try again.';
      } else if (isDocumentRequest) {
        message = 'Document processing timed out. Large or scanned PDFs may take longer to process. Please retry or upload an optimized PDF.';
      } else {
        message = 'Request timed out. Please try again.';
      }
    } else if (error.code === 'ERR_NETWORK' || message === 'Network Error' || [502, 503, 504].includes(error.response?.status)) {
      message = isAuthRequest
        ? 'Server is still waking up (free tier cold start). Please wait a few seconds and try again.'
        : 'Unable to reach the server. Please check your connection and try again.';
    }

    const errorPayload = {
      success: false,
      message,
    };
    return Promise.reject(errorPayload);
  }
);

export default api;
