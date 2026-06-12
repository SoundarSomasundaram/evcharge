import {
  generateAnalyticsSummary,
  prepareLLMSummary,
} from './analytics';

const STATIONS = [
  'Station A - Downtown',
  'Station B - Airport',
  'Station C - Mall',
  'Station D - Office Park',
  'Station E - Hospital',
];

const USERS = [
  'user_123', 'user_456', 'user_789', 'user_101', 'user_202',
  'user_303', 'user_404', 'user_505', 'user_606', 'user_707',
];

const STATUSES = ['completed', 'cancelled', 'in_progress', 'pending'];

let cachedSessions = null;

function generateMockSessions() {
  const sessions = [];

  for (let i = 1; i <= 150; i++) {
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    const energyConsumed =
      status === 'completed' ? Math.random() * 45 + 2 : Math.random() * 30;

    sessions.push({
      id: `session_${i}`,
      user_name_cont: USERS[Math.floor(Math.random() * USERS.length)],
      connector_charge_point_station_name_or_user_name_cont:
        STATIONS[Math.floor(Math.random() * STATIONS.length)],
      status,
      energy_consumed: Math.round(energyConsumed * 100) / 100,
    });
  }

  return sessions;
}

function getSessions() {
  if (!cachedSessions) cachedSessions = generateMockSessions();
  return cachedSessions;
}

export function resetMockData() {
  cachedSessions = null;
}

function delay(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildInsights(data) {
  const rate = data.cancellationRate;
  return {
    usageTrends: [
      `High volume of ${data.totalSessions} total sessions indicates strong network utilization`,
      data.inProgressSessions > 0
        ? `${data.inProgressSessions} sessions currently in progress show ongoing network activity`
        : null,
      'Peak usage patterns emerge during evening and weekend hours when charging demand is highest',
    ]
      .filter(Boolean)
      .join('. '),
    highConsumptionAnalysis: [
      `Average energy consumption of ${data.averageEnergyPerSession} kWh per session represents typical EV charging patterns`,
      data.totalEnergyConsumed > 1000
        ? `Total consumption of ${data.totalEnergyConsumed} kWh indicates substantial network load`
        : null,
      `${data.mostUsedStation || 'Top stations'} contribute significantly to overall energy consumption`,
    ]
      .filter(Boolean)
      .join('. '),
    cancellationPatterns: [
      `Current cancellation rate of ${rate}% suggests operational challenges or user friction`,
      rate > 15
        ? 'High cancellation rate indicates potential issues with station availability, pricing, or user experience'
        : 'Moderate cancellation rate suggests room for improvement in station management',
      'Cancellations typically occur due to station unavailability, connector issues, or unexpected delays',
    ].join('. '),
    operationalRecommendations: [
      'Investigate top cancellation hotspots to identify systematic issues',
      'Implement real-time connector availability updates to reduce cancellations',
      `Expand network capacity at ${data.mostUsedStation || 'high-utilization'} locations`,
      'Implement user incentives for off-peak charging',
    ].join('. '),
    peakUsageTimes: [
      'Weekdays: 7-9 AM and 5-7 PM are peak windows',
      'Weekends: 10 AM - 2 PM sees higher leisure charging demand',
      'Consider time-of-use pricing during evening peak hours (5-7 PM)',
    ].join('. '),
  };
}

export async function mockHealth() {
  await delay(100);
  return {
    status: 'ok',
    service: 'EV Charging Analytics (Demo)',
    version: '1.0.0',
  };
}

export async function mockSessionSummary() {
  await delay();
  const summary = generateAnalyticsSummary(getSessions());
  const m = summary.sessionMetrics;
  return {
    success: true,
    dataSource: 'mock',
    data: {
      totalSessions: m.totalSessions,
      completed: m.completed,
      cancelled: m.cancelled,
      inProgress: m.inProgress,
      pending: m.pending,
      completionRate: `${((m.completed / m.totalSessions) * 100).toFixed(2)}%`,
      cancellationRate: `${((m.cancelled / m.totalSessions) * 100).toFixed(2)}%`,
    },
    timestamp: summary.timestamp,
  };
}

export async function mockEnergyAnalytics() {
  await delay();
  const summary = generateAnalyticsSummary(getSessions());
  return {
    success: true,
    dataSource: 'mock',
    data: {
      ...summary.energyMetrics,
      unit: 'kWh',
      totalSessions: summary.sessionMetrics.totalSessions,
    },
    timestamp: summary.timestamp,
  };
}

export async function mockStationAnalytics() {
  await delay();
  const summary = generateAnalyticsSummary(getSessions());
  return {
    success: true,
    dataSource: 'mock',
    data: {
      totalStations: summary.stationMetrics.totalStations,
      mostUsedStation: summary.stationMetrics.mostUsedStation,
      leastUsedStation: summary.stationMetrics.leastUsedStation,
      stationBreakdown: summary.stationMetrics.allStations,
    },
    timestamp: summary.timestamp,
  };
}

export async function mockUserAnalytics() {
  await delay();
  const summary = generateAnalyticsSummary(getSessions());
  return {
    success: true,
    dataSource: 'mock',
    data: summary.userMetrics,
    timestamp: summary.timestamp,
  };
}

export async function mockAIInsights() {
  await delay(600);
  const summary = generateAnalyticsSummary(getSessions());
  const analytics = prepareLLMSummary(summary);
  return {
    success: true,
    dataSource: 'mock',
    cached: false,
    data: {
      analytics,
      insights: buildInsights(analytics),
      generatedAt: new Date().toISOString(),
      source: 'mock-llm',
    },
  };
}
