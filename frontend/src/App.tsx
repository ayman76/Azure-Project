import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import TeamDetailPage from "./pages/TeamDetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <Link to="/" className="app-title">
            Azure Sprint Dashboard
          </Link>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/teams/:teamId" element={<TeamDetailPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
