import { io } from "socket.io-client";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");

export function getAccessToken() {
  return localStorage.getItem("asklive.accessToken");
}

export function createSocket() {
  let refreshPromise = null;

  const socket = io(API_BASE_URL || undefined, {
    auth: (callback) => {
      callback({ token: getAccessToken() });
    },
  });

  socket.on("connect_error", async (error) => {
    const expiredToken = error.message
      .toLowerCase()
      .includes("expired");

    if (!expiredToken) {
      return;
    }

    if (!refreshPromise) {
      const refreshToken = localStorage.getItem("asklive.refreshToken");
      refreshPromise = fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Refresh failed");
          }
          return response.json();
        })
        .then((data) => {
          localStorage.setItem("asklive.accessToken", data.accessToken);
          localStorage.setItem("asklive.refreshToken", data.refreshToken);
          return data.accessToken;
        })
        .catch(() => {
          localStorage.removeItem("asklive.accessToken");
          localStorage.removeItem("asklive.refreshToken");
          return null;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    const accessToken = await refreshPromise;
    if (accessToken) {
      socket.auth = { token: accessToken };
      socket.connect();
    }
  });

  return socket;
}
