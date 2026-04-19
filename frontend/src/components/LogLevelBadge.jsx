export default function LogLevelBadge({ level }) {
  return <span className={`level-badge level-${level}`}>{level}</span>;
}
