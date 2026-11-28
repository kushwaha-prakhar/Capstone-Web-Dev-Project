import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="page">
      <h1>404 - Page not found</h1>
      <Link to="/dashboard">Go to dashboard</Link>
    </main>
  );
}
