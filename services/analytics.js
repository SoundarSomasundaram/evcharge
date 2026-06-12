/**
 * Calculate session metrics from charging data
 * @param {Array} sessions - Array of charging sessions
 * @returns {Object} Session metrics
 */
function calculateSessionMetrics(sessions) {
  const metrics = {
    totalSessions: sessions.length,
    completed: sessions.filter(s => s.status === 'completed').length,
    cancelled: sessions.filter(s => s.status === 'cancelled').length,
    inProgress: sessions.filter(s => s.status === 'in_progress').length,
    pending: sessions.filter(s => s.status === 'pending').length,
  };

  return metrics;
}

/**
 * Calculate energy metrics from charging data
 * @param {Array} sessions - Array of charging sessions
 * @returns {Object} Energy metrics
 */
function calculateEnergyMetrics(sessions) {
  const completedSessions = sessions.filter(s => s.status === 'completed' && s.energy_consumed);
  
  if (completedSessions.length === 0) {
    return {
      totalEnergyConsumed: 0,
      averageEnergyPerSession: 0,
      highestConsumptionSession: null,
      lowestConsumptionSession: null,
    };
  }

  const energyValues = completedSessions.map(s => s.energy_consumed);
  const totalEnergy = energyValues.reduce((sum, e) => sum + e, 0);

  return {
    totalEnergyConsumed: Math.round(totalEnergy * 100) / 100,
    averageEnergyPerSession: Math.round((totalEnergy / completedSessions.length) * 100) / 100,
    highestConsumptionSession: Math.max(...energyValues),
    lowestConsumptionSession: Math.min(...energyValues),
  };
}

/**
 * Calculate station metrics from charging data
 * @param {Array} sessions - Array of charging sessions
 * @returns {Object} Station metrics
 */
function calculateStationMetrics(sessions) {
  const stationUsage = {};

  sessions.forEach(session => {
    const stationName = session.connector_charge_point_station_name_or_user_name_cont;
    if (stationName) {
      stationUsage[stationName] = (stationUsage[stationName] || 0) + 1;
    }
  });

  const sortedStations = Object.entries(stationUsage)
    .sort((a, b) => b[1] - a[1]);

  return {
    totalStations: Object.keys(stationUsage).length,
    mostUsedStation: sortedStations[0] ? {
      name: sortedStations[0][0],
      sessions: sortedStations[0][1]
    } : null,
    leastUsedStation: sortedStations[sortedStations.length - 1] ? {
      name: sortedStations[sortedStations.length - 1][0],
      sessions: sortedStations[sortedStations.length - 1][1]
    } : null,
    allStations: Object.fromEntries(sortedStations),
  };
}

/**
 * Calculate user metrics from charging data
 * @param {Array} sessions - Array of charging sessions
 * @returns {Object} User metrics
 */
function calculateUserMetrics(sessions) {
  const userActivity = {};
  const userCancellations = {};

  sessions.forEach(session => {
    const userId = session.user_name_cont || 'unknown';
    
    // Total sessions per user
    userActivity[userId] = (userActivity[userId] || 0) + 1;
    
    // Cancellations per user
    if (session.status === 'cancelled') {
      userCancellations[userId] = (userCancellations[userId] || 0) + 1;
    }
  });

  const sortedUsers = Object.entries(userActivity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const frequentCancellers = Object.entries(userCancellations)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return {
    totalUsers: Object.keys(userActivity).length,
    topUsers: sortedUsers.map(([user, sessions]) => ({ user, sessions })),
    frequentCancellers: frequentCancellers.map(([user, cancellations]) => ({ user, cancellations })),
    averageSessionsPerUser: Math.round((sessions.length / Object.keys(userActivity).length) * 100) / 100,
  };
}

/**
 * Generate comprehensive analytics summary
 * @param {Array} sessions - Array of charging sessions
 * @returns {Object} Complete analytics summary
 */
function generateAnalyticsSummary(sessions) {
  return {
    timestamp: new Date().toISOString(),
    sessionMetrics: calculateSessionMetrics(sessions),
    energyMetrics: calculateEnergyMetrics(sessions),
    stationMetrics: calculateStationMetrics(sessions),
    userMetrics: calculateUserMetrics(sessions),
  };
}

/**
 * Prepare summary data for LLM analysis
 * @param {Object} analyticsSummary - Complete analytics summary
 * @returns {Object} Condensed summary for LLM
 */
function prepareLLMSummary(analyticsSummary) {
  return {
    totalSessions: analyticsSummary.sessionMetrics.totalSessions,
    completedSessions: analyticsSummary.sessionMetrics.completed,
    cancelledSessions: analyticsSummary.sessionMetrics.cancelled,
    inProgressSessions: analyticsSummary.sessionMetrics.inProgress,
    totalEnergyConsumed: analyticsSummary.energyMetrics.totalEnergyConsumed,
    averageEnergyPerSession: analyticsSummary.energyMetrics.averageEnergyPerSession,
    totalStations: analyticsSummary.stationMetrics.totalStations,
    totalUsers: analyticsSummary.userMetrics.totalUsers,
    mostUsedStation: analyticsSummary.stationMetrics.mostUsedStation?.name,
    topUser: analyticsSummary.userMetrics.topUsers[0]?.user,
    cancellationRate: Math.round((analyticsSummary.sessionMetrics.cancelled / analyticsSummary.sessionMetrics.totalSessions) * 100),
  };
}

module.exports = {
  calculateSessionMetrics,
  calculateEnergyMetrics,
  calculateStationMetrics,
  calculateUserMetrics,
  generateAnalyticsSummary,
  prepareLLMSummary,
};
