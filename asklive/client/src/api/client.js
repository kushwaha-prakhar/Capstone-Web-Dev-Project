
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");

let refreshPromise = null;

function apiUrl(path) {
  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  return `${API_BASE_URL}${normalizedPath}`;
}

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    const text = await response.text();

    throw new Error(
      `Expected JSON but received ${contentType || "unknown content type"}. Response: ${text.slice(0, 150)}`
    );
  }

  return response.json();
}

async function refreshSession() {
  if (!refreshPromise) {
    const refreshToken = localStorage.getItem("asklive.refreshToken");

    refreshPromise = fetch(apiUrl("/api/auth/refresh"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (response) => {
        const data = await parseResponse(response);

        if (!response.ok) {
          throw new Error(data.error || "Refresh failed");
        }

        localStorage.setItem("asklive.accessToken", data.accessToken);
        localStorage.setItem("asklive.refreshToken", data.refreshToken);

        return data;
      })
      .catch((error) => {
        localStorage.removeItem("asklive.accessToken");
        localStorage.removeItem("asklive.refreshToken");
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function apiFetch(path, options = {}) {
  const accessToken = localStorage.getItem("asklive.accessToken");
  const headers = new Headers(options.headers || {});

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  let response = await fetch(apiUrl(path), {
    ...options,
    headers,
  });

  if (response.status === 401) {
    await refreshSession();

    const newAccessToken = localStorage.getItem("asklive.accessToken");
    headers.set("Authorization", `Bearer ${newAccessToken}`);

    response = await fetch(apiUrl(path), {
      ...options,
      headers,
    });
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}
