import { Link } from "react-router-dom";
import type { TeamSummary } from "../types/dashboard";

export default function TeamProgressBar({ team }: { team: TeamSummary }) {
  const percent = team.progress?.completionPercent ?? 0;

  return (
    <div className="team-progress-row" data-testid="team-progress-row">
      <Link to={`/teams/${team.team.id}`}>{team.team.name}</Link>
      <div className="progress-track" aria-label={`${team.team.name} progress`}>
        <div
          className={`progress-fill${percent === 100 ? " completed-full" : ""}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span>
        {team.status === "error" ? <span className="team-error-badge">⚠ error</span> : `${percent}%`}
      </span>
    </div>
  );
}
