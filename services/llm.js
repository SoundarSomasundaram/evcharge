const { GoogleGenerativeAI } = require('@google/generative-ai');
const { generateInsights: generateMockInsights, generateQuickSummary: generateMockSummary } = require('./mockLLM');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

function flattenValue(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join('\n');
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .map(([key, val]) => `${key}: ${flattenValue(val)}`)
      .join('\n');
  }
  return String(value ?? '');
}

function parseGeminiInsights(responseText) {
  const cleaned = responseText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned);
  const keyMap = {
    usageTrends: ['usageTrends', 'Usage Trends'],
    highConsumptionAnalysis: ['highConsumptionAnalysis', 'High Consumption Analysis'],
    cancellationPatterns: ['cancellationPatterns', 'Cancellation Patterns'],
    operationalRecommendations: ['operationalRecommendations', 'Operational Recommendations'],
    peakUsageTimes: ['peakUsageTimes', 'Peak Usage Times'],
  };

  const insights = {};
  for (const [targetKey, aliases] of Object.entries(keyMap)) {
    const match = aliases.find((alias) => parsed[alias] !== undefined);
    if (match) {
      insights[targetKey] = flattenValue(parsed[match]);
    }
  }

  if (Object.keys(insights).length === 0) {
    throw new Error('No recognized insight keys in Gemini response');
  }

  return insights;
}

/**
 * Generate AI insights from analytics data
 * Falls back to mock insights if real API fails
 * @param {Object} summaryData - Analytics summary data
 * @returns {Promise<Object>} AI-generated insights
 */
async function generateInsights(summaryData) {
  try {
    const prompt = `
Analyze the following EV charging session statistics and provide actionable insights:

Total Sessions: ${summaryData.totalSessions}
Completed Sessions: ${summaryData.completedSessions}
Cancelled Sessions: ${summaryData.cancelledSessions} (${summaryData.cancellationRate}%)
In-Progress Sessions: ${summaryData.inProgressSessions}
Total Energy Consumed: ${summaryData.totalEnergyConsumed} kWh
Average Energy Per Session: ${summaryData.averageEnergyPerSession} kWh
Total Charging Stations: ${summaryData.totalStations}
Total Active Users: ${summaryData.totalUsers}
Most Used Station: ${summaryData.mostUsedStation}
Top User: ${summaryData.topUser}

Please provide:
1. **Usage Trends**: What patterns do you observe in the charging behavior?
2. **High Consumption Analysis**: Which sessions or stations are consuming the most energy?
3. **Cancellation Patterns**: Why might users be cancelling? What's the impact?
4. **Operational Recommendations**: What improvements can reduce cancellations and optimize energy use?
5. **Peak Usage Times**: When is the charging network most utilized?

Return ONLY valid JSON (no markdown fences) with exactly these keys:
usageTrends, highConsumptionAnalysis, cancellationPatterns, operationalRecommendations, peakUsageTimes.
Each value should be a plain string paragraph.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    let insights;
    try {
      insights = parseGeminiInsights(responseText);
    } catch (e) {
      insights = {
        usageTrends: responseText.slice(0, 500),
        highConsumptionAnalysis: 'Unable to parse structured response',
        cancellationPatterns: 'Unable to parse structured response',
        operationalRecommendations: 'Unable to parse structured response',
        peakUsageTimes: 'Unable to parse structured response',
        rawResponse: responseText,
      };
    }

    return {
      success: true,
      insights,
      generatedAt: new Date().toISOString(),
      source: 'gemini-api',
    };
  } catch (error) {
    console.warn('⚠️  Real Gemini API failed, using mock insights:', error.message);
    // Fallback to mock insights
    return await generateMockInsights(summaryData);
  }
}

/**
 * Generate quick summary using LLM (with fallback to mock)
 * @param {Object} analyticsData - Analytics data
 * @returns {Promise<string>} Quick summary
 */
async function generateQuickSummary(analyticsData) {
  try {
    const prompt = `
Provide a 2-3 sentence summary of these EV charging metrics in plain English:
- Total: ${analyticsData.totalSessions} sessions
- Completed: ${analyticsData.completedSessions}
- Cancelled: ${analyticsData.cancelledSessions}
- Energy: ${analyticsData.totalEnergyConsumed} kWh consumed
    `;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.warn('⚠️  Fallback to mock summary:', error.message);
    return await generateMockSummary(analyticsData);
  }
}

module.exports = {
  generateInsights,
  generateQuickSummary,
};
