import { useCallback, useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { fetchSessionSummary, fetchEnergyAnalytics } from '../api/client';
import DataSourceBadge from '../components/DataSourceBadge';

const STATUS_COLORS = {
  Completed: '#00d68f',
  Cancelled: '#f87171',
  'In Progress': '#60a5fa',
  Pending: '#94a3b8',
};

export default function Dashboard() {
  const [session, setSession] = useState(null);
  const [energy, setEnergy] = useState(null);
  const [dataSource, setDataSource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sessionRes, energyRes] = await Promise.all([
        fetchSessionSummary(),
        fetchEnergyAnalytics(),
      ]);
      setSession(sessionRes.data);
      setEnergy(energyRes.data);
      setDataSource(sessionRes.dataSource);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadData} />;
  if (!session || !energy) {
    return (
      <ErrorMessage
        message="No data received from the API. Check that the backend is running and VITE_API_BASE_URL is set on Netlify."
        onRetry={loadData}
      />
    );
  }

  const chartData = [
    { name: 'Completed', value: session.completed },
    { name: 'Cancelled', value: session.cancelled },
    { name: 'In Progress', value: session.inProgress },
    { name: 'Pending', value: session.pending },
  ].filter((d) => d.value > 0);

  return (
    <div className="page">
      <PageHeader
        title="Overview"
        description="Real-time EV charging session analytics"
        action={
          <div className="header-actions">
            <DataSourceBadge source={dataSource} />
            <button type="button" className="btn btn-secondary" onClick={loadData}>
              Refresh
            </button>
          </div>
        }
      />

      <section className="stat-grid">
        <StatCard label="Total Sessions" value={session.totalSessions} accent="green" />
        <StatCard label="Completed" value={session.completed} subtext={session.completionRate} accent="green" />
        <StatCard label="Cancelled" value={session.cancelled} subtext={session.cancellationRate} accent="red" />
        <StatCard label="In Progress" value={session.inProgress} accent="blue" />
      </section>

      <div className="content-grid">
        <div className="card">
          <h3>Session Status Breakdown</h3>
          <div className="chart-container">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#111820',
                      border: '1px solid #1e293b',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="empty-cell">No session data available for chart</p>
            )}
          </div>
        </div>

        <div className="card">
          <h3>Energy Summary</h3>
          <div className="energy-stats">
            <div className="energy-stat-row">
              <span>Total Consumed</span>
              <strong>{energy.totalEnergyConsumed} {energy.unit}</strong>
            </div>
            <div className="energy-stat-row">
              <span>Average per Session</span>
              <strong>{energy.averageEnergyPerSession} {energy.unit}</strong>
            </div>
            <div className="energy-stat-row">
              <span>Highest Session</span>
              <strong>{energy.highestConsumptionSession} {energy.unit}</strong>
            </div>
            <div className="energy-stat-row">
              <span>Lowest Session</span>
              <strong>{energy.lowestConsumptionSession} {energy.unit}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
