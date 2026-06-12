import { useCallback, useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { fetchStationAnalytics } from '../api/client';

function truncateName(name, max = 24) {
  if (!name) return 'Unknown';
  return name.length > max ? `${name.slice(0, max)}…` : name;
}

export default function Stations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchStationAnalytics();
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingSpinner message="Loading station analytics..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadData} />;
  if (!data) return <ErrorMessage message="No station data received from the API." onRetry={loadData} />;

  const chartData = Object.entries(data.stationBreakdown || {})
    .map(([name, sessions]) => ({
      name: truncateName(name),
      fullName: name,
      sessions,
    }))
    .slice(0, 10);

  return (
    <div className="page">
      <PageHeader
        title="Station Analytics"
        description="Charging station usage and distribution"
        action={
          <button type="button" className="btn btn-secondary" onClick={loadData}>
            Refresh
          </button>
        }
      />

      <section className="stat-grid">
        <StatCard label="Total Stations" value={data.totalStations} accent="blue" />
        <StatCard
          label="Most Used"
          value={truncateName(data.mostUsedStation?.name, 18)}
          subtext={`${data.mostUsedStation?.sessions ?? 0} sessions`}
          accent="green"
        />
        <StatCard
          label="Least Used"
          value={truncateName(data.leastUsedStation?.name, 18)}
          subtext={`${data.leastUsedStation?.sessions ?? 0} sessions`}
          accent="amber"
        />
      </section>

      <div className="card">
        <h3>Top Stations by Session Count</h3>
        <div className="chart-container tall">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 10, right: 30, bottom: 10, left: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" stroke="#64748b" />
              <YAxis
                type="category"
                dataKey="name"
                stroke="#64748b"
                width={140}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  background: '#111820',
                  border: '1px solid #1e293b',
                  borderRadius: '8px',
                }}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName}
              />
              <Bar dataKey="sessions" fill="#60a5fa" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3>All Stations</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Station</th>
                <th>Sessions</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.stationBreakdown || {}).map(([name, sessions]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{sessions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
