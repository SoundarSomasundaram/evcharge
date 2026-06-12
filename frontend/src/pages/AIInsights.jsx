import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { fetchAIInsights } from '../api/client';
import DataSourceBadge from '../components/DataSourceBadge';

const INSIGHT_LABELS = {
  usageTrends: 'Usage Trends',
  highConsumptionAnalysis: 'High Consumption Analysis',
  cancellationPatterns: 'Cancellation Patterns',
  operationalRecommendations: 'Operational Recommendations',
  peakUsageTimes: 'Peak Usage Times',
};

export default function AIInsights() {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAIInsights();
      setResponse(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingSpinner message="Generating AI insights..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadData} />;
  if (!response?.data) {
    return <ErrorMessage message="No AI insights received from the API." onRetry={loadData} />;
  }

  const insights = response.data?.insights || response.data;
  const analytics = response.data?.analytics;
  const generatedAt = response.data?.generatedAt;

  return (
    <div className="page">
      <PageHeader
        title="AI Insights"
        description="Gemini-powered analysis of your charging data"
        action={
          <div className="header-actions">
            <DataSourceBadge source={response.dataSource} />
            <DataSourceBadge source={response.data?.source} />
            {response.cached && (
              <span className="cache-badge">Cached · {response.cacheAge}</span>
            )}
            <button type="button" className="btn btn-secondary" onClick={loadData}>
              Refresh
            </button>
          </div>
        }
      />

      {analytics && (
        <section className="analytics-summary card">
          <h3>Data Summary</h3>
          <div className="summary-grid">
            <div><span>Total Sessions</span><strong>{analytics.totalSessions}</strong></div>
            <div><span>Completed</span><strong>{analytics.completedSessions}</strong></div>
            <div><span>Cancelled</span><strong>{analytics.cancelledSessions}</strong></div>
            <div><span>Total Energy</span><strong>{analytics.totalEnergyConsumed} kWh</strong></div>
            <div><span>Stations</span><strong>{analytics.totalStations}</strong></div>
            <div><span>Users</span><strong>{analytics.totalUsers}</strong></div>
          </div>
        </section>
      )}

      <section className="insights-grid">
        {Object.entries(INSIGHT_LABELS).map(([key, label]) => {
          const text = insights?.[key];
          if (!text) return null;
          return (
            <article key={key} className="insight-card">
              <h4>{label}</h4>
              <p>{text}</p>
            </article>
          );
        })}
      </section>

      {generatedAt && (
        <p className="timestamp">Generated at {new Date(generatedAt).toLocaleString()}</p>
      )}
    </div>
  );
}
