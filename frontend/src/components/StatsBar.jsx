import Icon from "./Icon.jsx";

export default function StatsBar({ stats, liveCount }) {
  const levelText =
    stats?.levels?.map((item) => `${item.key}: ${item.doc_count}`).join("  ") ||
    "No indexed levels yet";

  return (
    <section className="stats-bar">
      <div className="stat-item">
        <Icon name="database" />
        <div>
          <span>Total logs</span>
          <strong>{(stats?.total || 0).toLocaleString()}</strong>
        </div>
      </div>
      <div className="stat-item">
        <Icon name="activity" />
        <div>
          <span>Live ingestion</span>
          <strong>{liveCount.toLocaleString()}</strong>
        </div>
      </div>
      <div className="stat-item stat-wide">
        <Icon name="clock" />
        <div>
          <span>Levels</span>
          <strong>{levelText}</strong>
        </div>
      </div>
    </section>
  );
}
