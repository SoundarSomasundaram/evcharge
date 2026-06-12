const LABELS = {
  gettruepower: { text: 'Live Data', className: 'live' },
  mock: { text: 'Mock Data', className: 'mock' },
  'gemini-api': { text: 'Gemini AI', className: 'gemini' },
  'mock-llm': { text: 'Mock AI', className: 'mock' },
};

export default function DataSourceBadge({ source }) {
  if (!source) return null;
  const config = LABELS[source] || { text: source, className: 'default' };
  return <span className={`source-badge ${config.className}`}>{config.text}</span>;
}
