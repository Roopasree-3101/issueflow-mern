export default function StatsCards({ stats }) {
  const cards = [
    { label: 'Total Issues', value: stats.total ?? 0, tone: 'neutral' },
    { label: 'Open', value: stats.open ?? 0, tone: 'open' },
    { label: 'In Progress', value: stats.inProgress ?? 0, tone: 'progress' },
    { label: 'Resolved', value: stats.resolved ?? 0, tone: 'resolved' },
    { label: 'Active Critical', value: stats.critical ?? 0, tone: 'critical' },
  ];

  return (
    <section className="stats-grid" aria-label="Issue summary metrics">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card stat-${card.tone}`}>
          <span className="stat-label">{card.label}</span>
          <strong className="stat-value">{card.value}</strong>
        </div>
      ))}
    </section>
  );
}
