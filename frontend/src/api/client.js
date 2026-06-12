import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

const client = axios.create({
  baseURL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

export async function fetchHealth() {
  const { data } = await client.get('/api/health');
  return data;
}

export async function fetchSessionSummary() {
  const { data } = await client.get('/api/session-summary');
  return data;
}

export async function fetchEnergyAnalytics() {
  const { data } = await client.get('/api/energy-analytics');
  return data;
}

export async function fetchStationAnalytics() {
  const { data } = await client.get('/api/station-analytics');
  return data;
}

export async function fetchUserAnalytics() {
  const { data } = await client.get('/api/user-analytics');
  return data;
}

export async function fetchAIInsights() {
  const { data } = await client.get('/api/ai-insights');
  return data;
}

export async function fetchComprehensiveReport() {
  const { data } = await client.get('/api/comprehensive-report');
  return data;
}
