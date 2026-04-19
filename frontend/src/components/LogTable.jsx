import LogLevelBadge from "./LogLevelBadge.jsx";

function formatDate(value) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "medium"
  }).format(new Date(value));
}

export default function LogTable({ logs, loading }) {
  if (loading) {
    return (
      <div className="state-panel">
        <div className="loader" />
        <p>Loading logs</p>
      </div>
    );
  }

  if (!logs.length) {
    return (
      <div className="state-panel">
        <p>No logs found</p>
      </div>
    );
  }

  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Level</th>
            <th>Message</th>
            <th>Resource</th>
            <th>Trace</th>
            <th>Span</th>
            <th>Commit</th>
            <th>Parent</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td className="time-cell">{formatDate(log.timestamp)}</td>
              <td>
                <LogLevelBadge level={log.level} />
              </td>
              <td className="message-cell">
                {log.highlight?.message?.[0] ? (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: log.highlight.message[0]
                    }}
                  />
                ) : (
                  log.message
                )}
              </td>
              <td>{log.resourceId}</td>
              <td>{log.traceId}</td>
              <td>{log.spanId}</td>
              <td>{log.commit}</td>
              <td>{log.metadata?.parentResourceId}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
