const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function buildUrl(path, params = {}) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  return url;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export async function fetchLogs(params) {
  const url = buildUrl("/logs", params);
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch logs");
  }

  return data;
}

export async function fetchStats() {
  return request("/logs/stats");
}

export async function ingestSampleLog(log) {
  return request("/logs", {
    method: "POST",
    body: JSON.stringify(log)
  });
}

export function createLogStream(onMessage) {
  const streamUrl = `${API_BASE_URL}/logs/stream`;
  const source = new EventSource(streamUrl);

  source.addEventListener("log-ingested", (event) => {
    onMessage(JSON.parse(event.data));
  });

  return source;
}
