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
import { fetchEnergyAnalytics } from '../api/client';

export default function Energy() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchEnergyAnalytics();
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

  if (loading) return <LoadingSpinner message="Loading energy analytics..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadData} />;
  if (!data) return <ErrorMessage message="No energy data received from the API." onRetry={loadData} />;

  const barData = [
    { metric: 'Total', value: data.totalEnergyConsumed },
    { metric: 'Average', value: data.averageEnergyPerSession },
    { metric: 'Highest', value: data.highestConsumptionSession },
    { metric: 'Lowest', value: data.lowestConsumptionSession },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Energy Analytics"
        description={`Energy consumption across ${data.totalSessions} charging sessions`}
        action={
          <button type="button" className="btn btn-secondary" onClick={loadData}>
            Refresh
          </button>
        }
      />

      <section className="stat-grid">
        <StatCard
          label="Total Energy"
          value={`${data.totalEnergyConsumed} ${data.unit}`}
          accent="green"
        />
        <StatCard
          label="Average per Session"
          value={`${data.averageEnergyPerSession} ${data.unit}`}
          accent="blue"
        />
        <StatCard
          label="Peak Session"
          value={`${data.highestConsumptionSession} ${data.unit}`}
          accent="amber"
        />
        <StatCard
          label="Minimum Session"
          value={`${data.lowestConsumptionSession} ${data.unit}`}
          accent="default"
        />
      </section>

      <div className="card">
        <h3>Energy Metrics Comparison</h3>
        <div className="chart-container tall">
          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={barData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="metric" stroke="#64748b" />
              <YAxis stroke="#64748b" unit={` ${data.unit}`} />
              <Tooltip
                contentStyle={{
                  background: '#111820',
                  border: '1px solid #1e293b',
                  borderRadius: '8px',
                }}
                formatter={(value) => [`${value} ${data.unit}`, 'Energy']}
              />
              <Bar dataKey="value" fill="#00d68f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
