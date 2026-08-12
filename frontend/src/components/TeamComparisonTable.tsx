import { Link } from "react-router-dom";
import type { TeamSummary } from "../types/dashboard";
import SprintHealthBadge from "./SprintHealthBadge";

export default function TeamComparisonTable({ teams }: { teams: TeamSummary[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Team</th>
          <th>Sprint</th>
          <th>Progress</th>
          <th>Completed</th>
          <th>In Progress</th>
          <th>Remaining</th>
          <th>Achievements</th>
          <th>Health</th>
        </tr>
      </thead>
      <tbody>
        {teams.map((team) => (
          <tr key={team.team.id}>
            <td>
              <Link to={`/teams/${team.team.id}`}>{team.team.name}</Link>
            </td>
            <td>
              {team.status === "error" ? (
                <span className="team-error-badge">⚠ {team.error ?? "Unable to retrieve sprint data"}</span>
              ) : (
                team.sprint?.name ?? "No active sprint"
              )}
            </td>
            <td>{team.progress ? `${team.progress.completionPercent}%` : "—"}</td>
            <td>{team.progress?.completed ?? "—"}</td>
            <td>{team.progress?.inProgress ?? "—"}</td>
            <td>{team.progress?.notStarted ?? "—"}</td>
            <td>{team.achievementsCount}</td>
            <td>{team.health ? <SprintHealthBadge health={team.health.health} /> : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
