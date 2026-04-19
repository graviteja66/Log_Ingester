import { useCallback, useEffect, useMemo, useState } from "react";
import { createLogStream, fetchLogs, fetchStats, ingestSampleLog } from "./api/logsApi.js";
import FilterPanel from "./components/FilterPanel.jsx";
import Icon from "./components/Icon.jsx";
import LogTable from "./components/LogTable.jsx";
import Pagination from "./components/Pagination.jsx";
import StatsBar from "./components/StatsBar.jsx";

const emptyFilters = {
  q: "",
  level: "",
  message: "",
  regex: "",
  resourceId: "",
  traceId: "",
  spanId: "",
  commit: "",
  parentResourceId: "",
  startTime: "",
  endTime: ""
};

function toIsoFromLocal(value) {
  if (!value) {
    return "";
  }
  return new Date(value).toISOString();
}

function makeSampleLog() {
  const now = new Date();
  const id = Math.floor(Math.random() * 9000) + 1000;
  const levels = ["error", "warn", "info", "debug"];
  const level = levels[Math.floor(Math.random() * levels.length)];

  return {
    level,
    message:
      level === "error"
        ? "Failed to connect to DB after retry window"
        : "Request completed within service threshold",
    resourceId: `server-${id}`,
    timestamp: now.toISOString(),
    traceId: `trace-${crypto.randomUUID().slice(0, 8)}`,
    spanId: `span-${crypto.randomUUID().slice(0, 8)}`,
    commit: crypto.randomUUID().replaceAll("-", "").slice(0, 7),
    metadata: {
      parentResourceId: `server-${Math.floor(Math.random() * 9000) + 1000}`
    }
  };
}

export default function App() {
  const [filters, setFilters] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(50);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [liveCount, setLiveCount] = useState(0);

  const queryParams = useMemo(
    () => ({
      ...appliedFilters,
      startTime: toIsoFromLocal(appliedFilters.startTime),
      endTime: toIsoFromLocal(appliedFilters.endTime),
      page,
      limit
    }),
    [appliedFilters, page, limit]
  );

  const loadStats = useCallback(async () => {
    try {
      const response = await fetchStats();
      setStats(response);
    } catch {
      setStats(null);
    }
  }, []);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetchLogs(queryParams);
      setLogs(response.data);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [queryParams]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    loadStats();
  }, [loadStats, liveCount]);

  useEffect(() => {
    const source = createLogStream((payload) => {
      setLiveCount((current) => current + payload.count);
    });

    source.onerror = () => {
      source.close();
    };

    return () => source.close();
  }, []);

  const submitFilters = (event) => {
    event.preventDefault();
    setPage(1);
    setAppliedFilters(filters);
  };

  const resetFilters = () => {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setPage(1);
  };

  const addSampleLog = async () => {
    setError("");
    try {
      await ingestSampleLog(makeSampleLog());
      await loadLogs();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Elasticsearch-backed observability</p>
          <h1>Log Query Console</h1>
        </div>
        <button className="secondary-button" type="button" onClick={addSampleLog}>
          <Icon name="send" />
          Ingest sample
        </button>
      </header>

      <StatsBar stats={stats} liveCount={liveCount} />

      <section className="workspace">
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onSubmit={submitFilters}
          onReset={resetFilters}
          loading={loading}
        />

        {error ? <div className="error-banner">{error}</div> : null}

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          limit={limit}
          onPageChange={setPage}
        />

        <LogTable logs={logs} loading={loading} />
      </section>
    </main>
  );
}
