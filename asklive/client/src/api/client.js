let refreshPromise = null;

async function refreshSession() {
  if (!refreshPromise) {
    const refreshToken = localStorage.getItem("asklive.refreshToken");
    refreshPromise = fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (response) => {
        const data = await response.json();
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

  let response = await fetch(path, { ...options, headers });
  if (response.status === 401) {
    try {
      await refreshSession();
      const newAccessToken = localStorage.getItem("asklive.accessToken");
      headers.set("Authorization", `Bearer ${newAccessToken}`);
      response = await fetch(path, { ...options, headers });
    } catch (error) {
      throw error;
    }
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}
