import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDashboard } from "../hooks/useDashboard";
import { useTeamWorkItems } from "../hooks/useTeamWorkItems";
import SprintHealthBadge from "../components/SprintHealthBadge";
import WorkItemsTable from "../components/WorkItemsTable";
import AchievementsList from "../components/AchievementsList";
import Filters, { ALL_VALUE } from "../components/Filters";

export default function TeamDetailPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const { data: dashboard, loading: dashboardLoading } = useDashboard();
  const { data: teamWorkItems, loading: workItemsLoading, error } = useTeamWorkItems(teamId);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const teamSummary = useMemo(
    () => dashboard?.teams.find((t) => t.team.id === teamId),
    [dashboard, teamId]
  );

  const typeOptions = useMemo(() => {
    if (!teamWorkItems) return [];
    const types = new Set(teamWorkItems.workItems.map((w) => w.workItemType));
    return Array.from(types).map((t) => ({ value: t, label: t }));
  }, [teamWorkItems]);

  const stateOptions = useMemo(() => {
    if (!teamWorkItems) return [];
    const states = new Set(teamWorkItems.workItems.map((w) => w.state));
    return Array.from(states).map((s) => ({ value: s, label: s }));
  }, [teamWorkItems]);

  if (dashboardLoading || workItemsLoading) return <p className="muted">Loading team…</p>;
  if (error) return <p className="error-banner">Failed to load team data: {error}</p>;
  if (!teamSummary || !teamWorkItems) return <p className="error-banner">Team not found.</p>;

  const selectedType = filters.type && filters.type !== ALL_VALUE ? filters.type : null;
  const selectedState = filters.state && filters.state !== ALL_VALUE ? filters.state : null;

  const filteredWorkItems = teamWorkItems.workItems.filter(
    (item) => (!selectedType || item.workItemType === selectedType) && (!selectedState || item.state === selectedState)
  );

  const teamAchievements = dashboard
    ? {
        delivered: dashboard.achievements.delivered.filter((a) => a.team === teamSummary.team.name),
        upcoming: dashboard.achievements.upcoming.filter((a) => a.team === teamSummary.team.name)
      }
    : { delivered: [], upcoming: [] };

  return (
    <div>
      <Link to="/" className="back-link">
        ← Back to dashboard
      </Link>
      <div className="page-header">
        <h1>{teamSummary.team.name}</h1>
        {teamSummary.health && <SprintHealthBadge health={teamSummary.health.health} />}
      </div>

      {teamSummary.status === "error" ? (
        <div className="error-banner">⚠ Unable to retrieve sprint data: {teamSummary.error}</div>
      ) : (
        <div className="card section">
          <h2>Sprint Summary</h2>
          {teamSummary.sprint ? (
            <>
              <p>
                <strong>{teamSummary.sprint.name}</strong>{" "}
                <span className="muted">
                  {teamSummary.sprint.startDate ? new Date(teamSummary.sprint.startDate).toLocaleDateString() : "?"} –{" "}
                  {teamSummary.sprint.finishDate ? new Date(teamSummary.sprint.finishDate).toLocaleDateString() : "?"}
                </span>
              </p>
              <p>Progress: {teamSummary.progress?.completionPercent ?? 0}%</p>
              <p>
                Completed {teamSummary.progress?.completed ?? 0} · In Progress {teamSummary.progress?.inProgress ?? 0} ·
                Not Started {teamSummary.progress?.notStarted ?? 0}
              </p>
              {teamSummary.storyPoints && teamSummary.storyPoints.total > 0 && (
                <p>
                  Story Points: {teamSummary.storyPoints.completed} / {teamSummary.storyPoints.total}
                </p>
              )}
            </>
          ) : (
            <p className="muted">No active sprint for this team.</p>
          )}
        </div>
      )}

      <div className="section">
        <h2>Work Items</h2>
        <Filters
          fields={[
            { key: "type", label: "Type", options: typeOptions },
            { key: "state", label: "State", options: stateOptions }
          ]}
          values={filters}
          onChange={(key, value) => setFilters((prev) => ({ ...prev, [key]: value }))}
        />
        <WorkItemsTable workItems={filteredWorkItems} />
      </div>

      <AchievementsList delivered={teamAchievements.delivered} upcoming={teamAchievements.upcoming} />
    </div>
  );
}
