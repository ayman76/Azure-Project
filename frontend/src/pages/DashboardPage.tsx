import { useMemo, useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import SummaryCards from "../components/SummaryCards";
import TeamProgressBar from "../components/TeamProgressBar";
import TeamComparisonTable from "../components/TeamComparisonTable";
import AchievementsList from "../components/AchievementsList";
import RefreshButton from "../components/RefreshButton";
import Filters, { ALL_VALUE } from "../components/Filters";

export default function DashboardPage() {
  const { data, loading, refreshing, error, refresh } = useDashboard();
  const [filters, setFilters] = useState<Record<string, string>>({});

  const teamOptions = useMemo(
    () => (data ? data.teams.map((t) => ({ value: t.team.id, label: t.team.name })) : []),
    [data]
  );
  const categoryOptions = useMemo(() => {
    if (!data) return [];
    const categories = new Set<string>();
    [...data.achievements.delivered, ...data.achievements.upcoming].forEach((a) => {
      if (a.category) categories.add(a.category);
    });
    return Array.from(categories).map((c) => ({ value: c, label: c }));
  }, [data]);

  if (loading) return <p className="muted">Loading dashboard…</p>;
  if (error && !data) return <p className="error-banner">Failed to load dashboard: {error}</p>;
  if (!data) return null;

  const selectedTeam = filters.team && filters.team !== ALL_VALUE ? filters.team : null;
  const selectedCategory = filters.category && filters.category !== ALL_VALUE ? filters.category : null;

  const filteredTeams = selectedTeam ? data.teams.filter((t) => t.team.id === selectedTeam) : data.teams;
  const filterAchievement = (a: { team: string; category: string | null }) =>
    (!selectedTeam || data.teams.find((t) => t.team.id === selectedTeam)?.team.name === a.team) &&
    (!selectedCategory || a.category === selectedCategory);

  return (
    <div>
      <div className="page-header">
        <h1>Azure Sprint Dashboard</h1>
        <RefreshButton onRefresh={refresh} refreshing={refreshing} lastUpdated={data.generatedAt} />
      </div>
      {error && <div className="error-banner">Refresh failed: {error}</div>}

      <SummaryCards summary={data} />

      <Filters
        fields={[
          { key: "team", label: "Team", options: teamOptions },
          { key: "category", label: "Achievement Category", options: categoryOptions }
        ]}
        values={filters}
        onChange={(key, value) => setFilters((prev) => ({ ...prev, [key]: value }))}
      />

      <div className="section card">
        <h2>Team Progress</h2>
        {filteredTeams.map((team) => (
          <TeamProgressBar team={team} key={team.team.id} />
        ))}
      </div>

      <div className="section">
        <h2>Team Comparison</h2>
        <TeamComparisonTable teams={filteredTeams} />
      </div>

      <AchievementsList
        delivered={data.achievements.delivered.filter(filterAchievement)}
        upcoming={data.achievements.upcoming.filter(filterAchievement)}
      />
    </div>
  );
}
