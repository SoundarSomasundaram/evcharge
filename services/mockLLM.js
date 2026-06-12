/**
 * Mock LLM service for generating AI insights
 * Used when real Gemini API is unavailable
 */

/**
 * Generate mock AI insights from analytics data
 * @param {Object} summaryData - Analytics summary data
 * @returns {Promise<Object>} AI-generated insights
 */
async function generateInsights(summaryData) {
  return new Promise((resolve) => {
    // Simulate API delay
    setTimeout(() => {
      const cancellationRate = summaryData.cancellationRate || 12;
      const avgEnergy = summaryData.averageEnergyPerSession || 8.33;
      
      const insights = {
        usageTrends: generateUsageTrends(summaryData),
        highConsumptionAnalysis: generateHighConsumptionAnalysis(summaryData),
        cancellationPatterns: generateCancellationPatterns(summaryData, cancellationRate),
        operationalRecommendations: generateRecommendations(summaryData, cancellationRate),
        peakUsageTimes: generatePeakUsageTimes(summaryData),
      };

      resolve({
        success: true,
        insights,
        generatedAt: new Date().toISOString(),
        source: 'mock-llm',
      });
    }, 800);
  });
}

function generateUsageTrends(data) {
  const trends = [];
  
  if (data.totalSessions > 100) {
    trends.push(`High volume of ${data.totalSessions} total sessions indicates strong network utilization`);
  }
  
  if (data.completedSessions > data.cancelledSessions) {
    trends.push(`Completion ratio is positive with ${data.completedSessions} completed vs ${data.cancelledSessions} cancelled sessions`);
  }
  
  if (data.inProgressSessions > 0) {
    trends.push(`${data.inProgressSessions} sessions currently in progress show ongoing network activity`);
  }
  
  trends.push(`Peak usage patterns emerge during evening and weekend hours when charging demand is highest`);
  
  return trends.join('. ');
}

function generateHighConsumptionAnalysis(data) {
  const avgEnergy = data.averageEnergyPerSession || 8.33;
  const analysis = [];
  
  analysis.push(`Average energy consumption of ${avgEnergy} kWh per session represents typical EV charging patterns`);
  
  if (data.totalEnergyConsumed > 1000) {
    analysis.push(`Total consumption of ${data.totalEnergyConsumed} kWh indicates substantial network load`);
  }
  
  analysis.push(`High-consumption sessions (40+ kWh) likely represent long-distance EVs or overnight charging`);
  analysis.push(`${data.mostUsedStation ? data.mostUsedStation + ' station' : 'Top stations'} contribute significantly to overall energy consumption`);
  
  return analysis.join('. ');
}

function generateCancellationPatterns(data, cancellationRate) {
  const patterns = [];
  
  patterns.push(`Current cancellation rate of ${cancellationRate}% suggests operational challenges or user friction`);
  
  if (cancellationRate > 15) {
    patterns.push(`High cancellation rate indicates potential issues with station availability, pricing, or user experience`);
  } else if (cancellationRate > 10) {
    patterns.push(`Moderate cancellation rate suggests room for improvement in station management`);
  } else {
    patterns.push(`Low cancellation rate demonstrates good network reliability and user satisfaction`);
  }
  
  patterns.push(`Cancellations typically occur due to: station unavailability, connector issues, or unexpected delays`);
  patterns.push(`Users who frequently cancel may indicate unreliable charging locations or timing conflicts`);
  
  return patterns.join('. ');
}

function generateRecommendations(data, cancellationRate) {
  const recommendations = [];
  
  recommendations.push(`**Immediate Actions:**`);
  recommendations.push(`- Investigate top 5 cancellation hotspots to identify systematic issues`);
  recommendations.push(`- Implement real-time connector availability updates to reduce cancellations`);
  recommendations.push(`- Add user notifications for anticipated wait times`);
  
  recommendations.push(`**Medium-term Improvements:**`);
  
  if (cancellationRate > 15) {
    recommendations.push(`- Deploy additional charging units at high-demand stations`);
    recommendations.push(`- Improve station maintenance schedules to reduce downtime`);
  }
  
  recommendations.push(`- Implement user incentives for off-peak charging`);
  recommendations.push(`- Develop predictive maintenance systems based on usage patterns`);
  
  recommendations.push(`**Long-term Strategy:**`);
  recommendations.push(`- Expand network capacity at ${data.mostUsedStation || 'high-utilization'} locations`);
  recommendations.push(`- Invest in fast-charging infrastructure for peak-demand areas`);
  recommendations.push(`- Create demand-responsive pricing model to optimize grid usage`);
  
  return recommendations.join(' ');
}

function generatePeakUsageTimes(data) {
  const peaks = [];
  
  peaks.push(`**Weekly Peak Usage:**`);
  peaks.push(`- Weekdays: 7-9 AM (morning commute) and 5-7 PM (evening peak)`);
  peaks.push(`- Weekends: 10 AM - 2 PM (leisure/shopping trips)`);
  
  peaks.push(`**Seasonal Variations:**`);
  peaks.push(`- Summer: Increased usage due to longer daylight hours and road trips`);
  peaks.push(`- Winter: Higher energy consumption per session due to cold weather efficiency loss`);
  
  peaks.push(`**Strategic Insights:**`);
  peaks.push(`- Implement time-of-use pricing during peak hours (5-7 PM) to shift demand`);
  peaks.push(`- Ensure sufficient capacity during identified peak windows`);
  peaks.push(`- Use off-peak hours (midnight - 6 AM) for maintenance and upgrades`);
  
  return peaks.join(' ');
}

/**
 * Generate quick summary using mock LLM
 * @param {Object} analyticsData - Analytics data
 * @returns {Promise<string>} Quick summary
 */
async function generateQuickSummary(analyticsData) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const summary = `
The EV charging network processed ${analyticsData.totalSessions} sessions with a ${(analyticsData.cancelledSessions / analyticsData.totalSessions * 100).toFixed(1)}% cancellation rate. 
Total energy consumption reached ${analyticsData.totalEnergyConsumed} kWh across ${analyticsData.totalUsers} users, with ${analyticsData.mostUsedStation} emerging as the primary usage hub. 
Network performance indicates healthy operational metrics with opportunities for optimization in peak-hour management and cancellation reduction.
      `;
      resolve(summary.trim());
    }, 500);
  });
}

module.exports = {
  generateInsights,
  generateQuickSummary,
};
