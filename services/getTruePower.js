const axios = require('axios');
const { getMockChargingSessions } = require('./mockData');

const getTruePowerAPI = axios.create({
  baseURL: process.env.TRUEPOWER_API_BASE_URL,
  headers: {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'en-GB,en-US;q=0.9,en;q=0.8,hi;q=0.7',
    'authorization': `Bearer ${(process.env.TRUEPOWER_API_TOKEN || '').trim()}`,
    'origin': 'https://stg.gettruepower.in',
    'priority': 'u=1, i',
    'referer': 'https://stg.gettruepower.in/',
    'sec-ch-ua': '"Chromium";v="148", "Google Chrome";v="148", "(Not)A)Brand";v="99"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"macOS"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site',
    'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36'
  }
});

/**
 * Fetch charging sessions from GetTruePower API
 * Falls back to mock data if real API fails
 * @param {Object} filters - Filter parameters
 * @returns {Promise<Array>} Array of charging sessions
 */
async function fetchChargingSessions(filters = {}) {
  try {
    const params = {
      page: filters.page || 1,
      ...filters
    };

    const response = await getTruePowerAPI.get('/charge_sessions/', { params });
    
    console.log(`✅ Fetched ${response.data.results?.length || 0} charging sessions from GetTruePower API`);
    return response.data.results || [];
  } catch (error) {
    console.warn('⚠️  GetTruePower API failed, using mock data:', error.message);
    if ((filters.page || 1) > 1) {
      return [];
    }
    const mockData = await getMockChargingSessions(filters);
    console.log(`📊 Using ${mockData.results.length} mock sessions for testing`);
    return mockData.results;
  }
}

/**
 * Fetch all charging sessions with pagination (or mock data as fallback)
 * @param {number} maxPages - Maximum pages to fetch
 * @returns {Promise<Array>} All charging sessions
 */
async function fetchAllChargingSessions(maxPages = 5) {
  try {
    let allSessions = [];
    let page = 1;

    while (page <= maxPages) {
      const sessions = await fetchChargingSessions({ page });
      
      if (sessions.length === 0) {
        break;
      }

      allSessions = [...allSessions, ...sessions];
      page++;
    }

    console.log(`✅ Fetched total ${allSessions.length} charging sessions`);
    return allSessions;
  } catch (error) {
    console.warn('⚠️  Error fetching all sessions, using mock data:', error.message);
    const mockData = await getMockChargingSessions();
    return mockData.results;
  }
}

module.exports = {
  fetchChargingSessions,
  fetchAllChargingSessions,
  getTruePowerAPI
};
