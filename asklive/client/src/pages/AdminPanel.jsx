import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  async function loadAdminData() {
    setError("");
    try {
      const [userData, eventData] = await Promise.all([
        apiFetch("/api/admin/users"),
        apiFetch("/api/admin/events"),
      ]);
      setUsers(userData.users);
      setEvents(eventData.events);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function changeRole(userId, role) {
    try {
      await apiFetch(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteEvent(eventId) {
    try {
      await apiFetch(`/api/admin/events/${eventId}`, { method: "DELETE" });
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="page">
      <h1 className="outside-heading">Admin panel</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <section className="card">
        <h2>Users</h2>
        {users.map((user) => (
          <div className="admin-row" key={user.id}>
            <span>{user.name} - {user.email}</span>
            <select value={user.role} onChange={(event) => changeRole(user.id, event.target.value)}>
              <option value="audience">Audience</option>
              <option value="host">Host</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        ))}
      </section>
      <section className="card">
        <h2>Events</h2>
        {events.map((event) => (
          <div className="admin-row" key={event.id}>
            <span>{event.title} ({event.code})</span>
            <button type="button" onClick={() => deleteEvent(event.id)}>Delete</button>
          </div>
        ))}
      </section>
    </main>
  );
}
