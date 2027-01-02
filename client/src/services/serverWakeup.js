import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

let status = 'idle'; // 'idle' | 'waking' | 'ready'
let activePromise = null;
const listeners = new Set();

const notify = () => {
  listeners.forEach((cb) => {
    try {
      cb(status);
    } catch (_) {}
  });
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const getServerStatus = () => status;

export const subscribeServerStatus = (cb) => {
  listeners.add(cb);
  cb(status);
  return () => listeners.delete(cb);
};

/**
 * Wake up the Render free-tier backend by polling /health until it responds.
 * Safe to call multiple times — concurrent calls share the same loop.
 */
export const wakeServer = ({ maxAttempts = 18, retryDelayMs = 3500 } = {}) => {
  if (status === 'ready') return Promise.resolve(true);
  if (activePromise) return activePromise;

  status = 'waking';
  notify();

  activePromise = (async () => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await axios.get(`${BASE_URL}/health`, {
          timeout: 30000,
          headers: { 'Cache-Control': 'no-cache' },
        });
        status = 'ready';
        activePromise = null;
        notify();
        return true;
      } catch (_) {
        if (attempt < maxAttempts) {
          await sleep(retryDelayMs);
        }
      }
    }
    status = 'idle';
    activePromise = null;
    notify();
    return false;
  })();

  return activePromise;
};

/**
 * Mark the server as ready whenever any normal API call succeeds.
 */
export const markServerReady = () => {
  if (status !== 'ready') {
    status = 'ready';
    notify();
  }
};
