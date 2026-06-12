import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

const client = axios.create({
  baseURL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

function getApiErrorMessage(error, endpoint) {
  if (error.response?.data?.error) return error.response.data.error;
  if (error.code === 'ERR_NETWORK' || !error.response) {
    if (!baseURL && import.meta.env.PROD) {
      return `Cannot reach the API (${endpoint}). Set VITE_API_BASE_URL in Netlify environment variables to your deployed backend URL.`;
    }
    return `Cannot reach the API (${endpoint}). Make sure the backend is running.`;
  }
  if (typeof error.response?.data === 'string' && error.response.data.includes('<!doctype html>')) {
    return `API returned HTML instead of JSON. Set VITE_API_BASE_URL to your backend URL in production.`;
  }
  return error.message || 'Request failed';
}

async function get(endpoint) {
  try {
    const { data } = await client.get(endpoint);

    if (!data || typeof data !== 'object') {
      throw new Error(`Invalid API response from ${endpoint}.`);
    }

    if (data.success === false) {
      throw new Error(data.error || `API error on ${endpoint}`);
    }

    return data;
  } catch (error) {
    const message = getApiErrorMessage(error, endpoint);
    const wrapped = new Error(message);
    wrapped.cause = error;
    throw wrapped;
  }
}

export async function fetchHealth() {
  const { data } = await client.get('/api/health');
  return data;
}

export async function fetchSessionSummary() {
  return get('/api/session-summary');
}

export async function fetchEnergyAnalytics() {
  return get('/api/energy-analytics');
}

export async function fetchStationAnalytics() {
  return get('/api/station-analytics');
}

export async function fetchUserAnalytics() {
  return get('/api/user-analytics');
}

export async function fetchAIInsights() {
  return get('/api/ai-insights');
}

export async function fetchComprehensiveReport() {
  return get('/api/comprehensive-report');
}
