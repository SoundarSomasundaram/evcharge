import axios from 'axios';
import * as mockApi from './mockApi';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';
// Production without a backend URL → use built-in demo data (Netlify/Vercel frontend-only)
const useMock = !baseURL && import.meta.env.PROD;

const client = axios.create({
  baseURL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

function getApiErrorMessage(error, endpoint) {
  if (error.response?.data?.error) return error.response.data.error;
  if (error.code === 'ERR_NETWORK' || !error.response) {
    return `Cannot reach the API (${endpoint}). Make sure the backend is running.`;
  }
  return error.message || 'Request failed';
}

async function get(endpoint) {
  const { data } = await client.get(endpoint);

  if (!data || typeof data !== 'object') {
    throw new Error(`Invalid API response from ${endpoint}.`);
  }

  if (data.success === false) {
    throw new Error(data.error || `API error on ${endpoint}`);
  }

  return data;
}

async function request(endpoint, mockFn) {
  if (useMock) return mockFn();
  try {
    return await get(endpoint);
  } catch (error) {
    const message = getApiErrorMessage(error, endpoint);
    const wrapped = new Error(message);
    wrapped.cause = error;
    throw wrapped;
  }
}

export async function fetchHealth() {
  if (useMock) return mockApi.mockHealth();
  const { data } = await client.get('/api/health');
  return data;
}

export async function fetchSessionSummary() {
  return request('/api/session-summary', mockApi.mockSessionSummary);
}

export async function fetchEnergyAnalytics() {
  return request('/api/energy-analytics', mockApi.mockEnergyAnalytics);
}

export async function fetchStationAnalytics() {
  return request('/api/station-analytics', mockApi.mockStationAnalytics);
}

export async function fetchUserAnalytics() {
  return request('/api/user-analytics', mockApi.mockUserAnalytics);
}

export async function fetchAIInsights() {
  return request('/api/ai-insights', mockApi.mockAIInsights);
}

export async function fetchComprehensiveReport() {
  return request('/api/comprehensive-report', async () => {
    const summary = await mockApi.mockSessionSummary();
    const energy = await mockApi.mockEnergyAnalytics();
    const stations = await mockApi.mockStationAnalytics();
    const users = await mockApi.mockUserAnalytics();
    const ai = await mockApi.mockAIInsights();
    return {
      success: true,
      dataSource: 'mock',
      data: {
        sessionMetrics: summary.data,
        energyMetrics: energy.data,
        stationMetrics: stations.data,
        userMetrics: users.data,
        aiInsights: ai.data.insights,
      },
      timestamp: summary.timestamp,
      generatedAt: ai.data.generatedAt,
    };
  });
}

export const isDemoMode = useMock;
