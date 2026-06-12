export function calculateSessionMetrics(sessions) {
  return {
    totalSessions: sessions.length,
    completed: sessions.filter((s) => s.status === 'completed').length,
    cancelled: sessions.filter((s) => s.status === 'cancelled').length,
    inProgress: sessions.filter((s) => s.status === 'in_progress').length,
    pending: sessions.filter((s) => s.status === 'pending').length,
  };
}

export function calculateEnergyMetrics(sessions) {
  const completedSessions = sessions.filter((s) => s.status === 'completed' && s.energy_consumed);

  if (!completedSessions.length) {
    return {
      totalEnergyConsumed: 0,
      averageEnergyPerSession: 0,
      highestConsumptionSession: null,
      lowestConsumptionSession: null,
    };
  }

  const energyValues = completedSessions.map((s) => s.energy_consumed);
  const totalEnergy = energyValues.reduce((sum, e) => sum + e, 0);

  return {
    totalEnergyConsumed: Math.round(totalEnergy * 100) / 100,
    averageEnergyPerSession: Math.round((totalEnergy / completedSessions.length) * 100) / 100,
    highestConsumptionSession: Math.max(...energyValues),
    lowestConsumptionSession: Math.min(...energyValues),
  };
}

export function calculateStationMetrics(sessions) {
  const stationUsage = {};

  sessions.forEach((session) => {
    const name = session.connector_charge_point_station_name_or_user_name_cont;
    if (name) stationUsage[name] = (stationUsage[name] || 0) + 1;
  });

  const sortedStations = Object.entries(stationUsage).sort((a, b) => b[1] - a[1]);

  return {
    totalStations: Object.keys(stationUsage).length,
    mostUsedStation: sortedStations[0]
      ? { name: sortedStations[0][0], sessions: sortedStations[0][1] }
      : null,
    leastUsedStation: sortedStations[sortedStations.length - 1]
      ? {
          name: sortedStations[sortedStations.length - 1][0],
          sessions: sortedStations[sortedStations.length - 1][1],
        }
      : null,
    allStations: Object.fromEntries(sortedStations),
  };
}

export function calculateUserMetrics(sessions) {
  const userActivity = {};
  const userCancellations = {};

  sessions.forEach((session) => {
    const userId = session.user_name_cont || 'unknown';
    userActivity[userId] = (userActivity[userId] || 0) + 1;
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

  const totalUsers = Object.keys(userActivity).length;

  return {
    totalUsers,
    topUsers: sortedUsers.map(([user, count]) => ({ user, sessions: count })),
    frequentCancellers: frequentCancellers.map(([user, cancellations]) => ({
      user,
      cancellations,
    })),
    averageSessionsPerUser:
      totalUsers > 0 ? Math.round((sessions.length / totalUsers) * 100) / 100 : 0,
  };
}

export function generateAnalyticsSummary(sessions) {
  return {
    timestamp: new Date().toISOString(),
    sessionMetrics: calculateSessionMetrics(sessions),
    energyMetrics: calculateEnergyMetrics(sessions),
    stationMetrics: calculateStationMetrics(sessions),
    userMetrics: calculateUserMetrics(sessions),
  };
}

export function prepareLLMSummary(summary) {
  const { sessionMetrics, energyMetrics, stationMetrics, userMetrics } = summary;
  return {
    totalSessions: sessionMetrics.totalSessions,
    completedSessions: sessionMetrics.completed,
    cancelledSessions: sessionMetrics.cancelled,
    inProgressSessions: sessionMetrics.inProgress,
    totalEnergyConsumed: energyMetrics.totalEnergyConsumed,
    averageEnergyPerSession: energyMetrics.averageEnergyPerSession,
    totalStations: stationMetrics.totalStations,
    totalUsers: userMetrics.totalUsers,
    mostUsedStation: stationMetrics.mostUsedStation?.name,
    topUser: userMetrics.topUsers[0]?.user,
    cancellationRate: sessionMetrics.totalSessions
      ? Math.round((sessionMetrics.cancelled / sessionMetrics.totalSessions) * 100)
      : 0,
  };
}
