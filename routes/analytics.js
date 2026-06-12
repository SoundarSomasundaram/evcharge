const express = require('express');
const router = express.Router();
const { fetchAllChargingSessions } = require('../services/getTruePower');
const {
  generateAnalyticsSummary,
  prepareLLMSummary,
} = require('../services/analytics');
const { generateInsights } = require('../services/llm');

// Cache for analytics data (expires after 5 minutes)
let cachedAnalytics = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

function getDataSource(sessions) {
  if (!sessions.length) return 'unknown';
  return sessions[0].id?.startsWith('session_') ? 'mock' : 'gettruepower';
}

/**
 * GET /api/session-summary
 * Returns session statistics (completed, cancelled, in-progress, etc.)
 */
router.get('/session-summary', async (req, res) => {
  try {
    const sessions = await fetchAllChargingSessions();
    const summary = generateAnalyticsSummary(sessions);

    res.json({
      success: true,
      dataSource: getDataSource(sessions),
      data: {
        totalSessions: summary.sessionMetrics.totalSessions,
        completed: summary.sessionMetrics.completed,
        cancelled: summary.sessionMetrics.cancelled,
        inProgress: summary.sessionMetrics.inProgress,
        pending: summary.sessionMetrics.pending,
        completionRate: (summary.sessionMetrics.completed / summary.sessionMetrics.totalSessions * 100).toFixed(2) + '%',
        cancellationRate: (summary.sessionMetrics.cancelled / summary.sessionMetrics.totalSessions * 100).toFixed(2) + '%',
      },
      timestamp: summary.timestamp,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/energy-analytics
 * Returns energy consumption metrics
 */
router.get('/energy-analytics', async (req, res) => {
  try {
    const sessions = await fetchAllChargingSessions();
    const summary = generateAnalyticsSummary(sessions);

    res.json({
      success: true,
      dataSource: getDataSource(sessions),
      data: {
        totalEnergyConsumed: summary.energyMetrics.totalEnergyConsumed,
        averageEnergyPerSession: summary.energyMetrics.averageEnergyPerSession,
        highestConsumptionSession: summary.energyMetrics.highestConsumptionSession,
        lowestConsumptionSession: summary.energyMetrics.lowestConsumptionSession,
        unit: 'kWh',
        totalSessions: summary.sessionMetrics.totalSessions,
      },
      timestamp: summary.timestamp,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/station-analytics
 * Returns charging station usage metrics
 */
router.get('/station-analytics', async (req, res) => {
  try {
    const sessions = await fetchAllChargingSessions();
    const summary = generateAnalyticsSummary(sessions);

    res.json({
      success: true,
      dataSource: getDataSource(sessions),
      data: {
        totalStations: summary.stationMetrics.totalStations,
        mostUsedStation: summary.stationMetrics.mostUsedStation,
        leastUsedStation: summary.stationMetrics.leastUsedStation,
        stationBreakdown: summary.stationMetrics.allStations,
      },
      timestamp: summary.timestamp,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/user-analytics
 * Returns user behavior and activity metrics
 */
router.get('/user-analytics', async (req, res) => {
  try {
    const sessions = await fetchAllChargingSessions();
    const summary = generateAnalyticsSummary(sessions);

    res.json({
      success: true,
      dataSource: getDataSource(sessions),
      data: {
        totalUsers: summary.userMetrics.totalUsers,
        averageSessionsPerUser: summary.userMetrics.averageSessionsPerUser,
        topUsers: summary.userMetrics.topUsers,
        frequentCancellers: summary.userMetrics.frequentCancellers,
      },
      timestamp: summary.timestamp,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/ai-insights
 * Returns AI-generated insights based on analytics
 */
router.get('/ai-insights', async (req, res) => {
  try {
    // Check cache
    const now = Date.now();
    if (cachedAnalytics && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
      return res.json({
        success: true,
        data: cachedAnalytics,
        cached: true,
        cacheAge: `${Math.round((now - cacheTimestamp) / 1000)}s`,
      });
    }

    // Fetch fresh data
    const sessions = await fetchAllChargingSessions();
    const summary = generateAnalyticsSummary(sessions);
    const llmSummary = prepareLLMSummary(summary);

    // Generate insights
    const insightsResult = await generateInsights(llmSummary);

    // Cache the result
    cachedAnalytics = {
      analytics: llmSummary,
      insights: insightsResult.insights,
      generatedAt: insightsResult.generatedAt,
      source: insightsResult.source,
    };
    cacheTimestamp = now;

    res.json({
      success: insightsResult.success,
      data: insightsResult.success ? cachedAnalytics : insightsResult.fallbackInsights,
      dataSource: getDataSource(sessions),
      cached: false,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/comprehensive-report
 * Returns complete analytics and insights in one call
 */
router.get('/comprehensive-report', async (req, res) => {
  try {
    const sessions = await fetchAllChargingSessions();
    const summary = generateAnalyticsSummary(sessions);
    const llmSummary = prepareLLMSummary(summary);

    // Generate AI insights
    const insightsResult = await generateInsights(llmSummary);

    res.json({
      success: true,
      data: {
        sessionMetrics: summary.sessionMetrics,
        energyMetrics: summary.energyMetrics,
        stationMetrics: summary.stationMetrics,
        userMetrics: summary.userMetrics,
        aiInsights: insightsResult.insights,
      },
      timestamp: summary.timestamp,
      generatedAt: insightsResult.generatedAt,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/ai-insights (with custom analysis)
 * Allows custom prompts for AI analysis
 */
router.post('/ai-insights', express.json(), async (req, res) => {
  try {
    const { customPrompt } = req.body;

    if (!customPrompt) {
      return res.status(400).json({
        success: false,
        error: 'customPrompt is required',
      });
    }

    const sessions = await fetchAllChargingSessions();
    const summary = generateAnalyticsSummary(sessions);
    const llmSummary = prepareLLMSummary(summary);

    // Create custom analysis request
    const { generateInsights: genInsights } = require('../services/llm');
    // For now, just use the standard insights
    const insightsResult = await generateInsights(llmSummary);

    res.json({
      success: insightsResult.success,
      data: insightsResult.insights,
      customPrompt,
      note: 'Custom prompt feature - currently returns standard insights',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'EV Charging Analytics API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
