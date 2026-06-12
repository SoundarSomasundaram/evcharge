import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { fetchUserAnalytics } from '../api/client';

export default function Users() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchUserAnalytics();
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

  if (loading) return <LoadingSpinner message="Loading user analytics..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadData} />;
  if (!data) return <ErrorMessage message="No user data received from the API." onRetry={loadData} />;

  return (
    <div className="page">
      <PageHeader
        title="User Analytics"
        description="User behavior and charging activity patterns"
        action={
          <button type="button" className="btn btn-secondary" onClick={loadData}>
            Refresh
          </button>
        }
      />

      <section className="stat-grid">
        <StatCard label="Total Users" value={data.totalUsers} accent="blue" />
        <StatCard
          label="Avg Sessions / User"
          value={data.averageSessionsPerUser}
          accent="green"
        />
        <StatCard
          label="Top User Sessions"
          value={data.topUsers?.[0]?.sessions ?? 0}
          subtext={data.topUsers?.[0]?.user}
          accent="amber"
        />
      </section>

      <div className="content-grid">
        <div className="card">
          <h3>Top Users by Sessions</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Sessions</th>
                </tr>
              </thead>
              <tbody>
                {(data.topUsers || []).map((user, i) => (
                  <tr key={user.user}>
                    <td>{i + 1}</td>
                    <td>{user.user}</td>
                    <td>
                      <span className="badge">{user.sessions}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3>Frequent Cancellers</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Cancellations</th>
                </tr>
              </thead>
              <tbody>
                {(data.frequentCancellers || []).length === 0 ? (
                  <tr>
                    <td colSpan={2} className="empty-cell">No cancellations recorded</td>
                  </tr>
                ) : (
                  data.frequentCancellers.map((user) => (
                    <tr key={user.user}>
                      <td>{user.user}</td>
                      <td>
                        <span className="badge badge-red">{user.cancellations}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
