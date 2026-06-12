/**
 * Mock charging sessions data for testing when real API is unavailable
 */

function generateMockSessions() {
  const statuses = ['completed', 'cancelled', 'in_progress', 'pending'];
  const stationNames = [
    'Station A - Downtown',
    'Station B - Airport',
    'Station C - Mall',
    'Station D - Office Park',
    'Station E - Hospital',
  ];
  const userNames = [
    'user_123', 'user_456', 'user_789', 'user_101', 'user_202',
    'user_303', 'user_404', 'user_505', 'user_606', 'user_707'
  ];

  const sessions = [];

  for (let i = 1; i <= 150; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const energyConsumed = status === 'completed' ? 
      (Math.random() * 45 + 2) : 
      (Math.random() * 30);

    sessions.push({
      id: `session_${i}`,
      user_name_cont: userNames[Math.floor(Math.random() * userNames.length)],
      connector_charge_point_station_name_or_user_name_cont: stationNames[Math.floor(Math.random() * stationNames.length)],
      status: status,
      energy_consumed: Math.round(energyConsumed * 100) / 100,
      start_time: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      end_time: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      duration_minutes: Math.floor(Math.random() * 480 + 30),
      connector_type: ['Type 2', 'CCS', 'CHAdeMO'][Math.floor(Math.random() * 3)],
    });
  }

  return sessions;
}

/**
 * Get mock sessions (simulates API response)
 */
async function getMockChargingSessions(filters = {}) {
  return new Promise((resolve) => {
    // Simulate API delay
    setTimeout(() => {
      const sessions = generateMockSessions();
      resolve({
        success: true,
        results: sessions,
        count: sessions.length,
      });
    }, 500);
  });
}

module.exports = {
  generateMockSessions,
  getMockChargingSessions,
};
