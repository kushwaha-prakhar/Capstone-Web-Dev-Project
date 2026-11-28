import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import JoinEvent from "./pages/JoinEvent.jsx";
import EventRoom from "./pages/EventRoom.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import NotFound from "./pages/NotFound.jsx";
import LeafBackground from "./components/LeafBackground.jsx";

export default function App() {
  const location = useLocation();
  const [leavesPaused, setLeavesPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", leavesPaused);
  }, [leavesPaused]);

  return (
    <>
      <div className="forest-background" aria-hidden="true" />
      <LeafBackground paused={leavesPaused} />
      <Navbar
        leavesPaused={leavesPaused}
        onToggleLeaves={() => setLeavesPaused((current) => !current)}
      />
      <div className="route-view" key={location.pathname}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/join" element={<JoinEvent />} />
          <Route path="/events/:eventId" element={<EventRoom />} />
        </Route>
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminPanel />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </div>
    </>
  );
}
