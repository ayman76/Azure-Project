import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import TeamProgressBar from "../TeamProgressBar";
import type { TeamSummary } from "../../types/dashboard";

function makeTeamSummary(overrides: Partial<TeamSummary>): TeamSummary {
  return {
    team: { id: "t1", name: "Team A" },
    status: "ok",
    sprint: null,
    progress: { total: 10, completed: 7, inProgress: 2, notStarted: 1, completionPercent: 70 },
    storyPoints: null,
    health: null,
    achievementsCount: 0,
    ...overrides
  };
}

describe("TeamProgressBar", () => {
  it("renders the team name and completion percentage", () => {
    render(
      <MemoryRouter>
        <TeamProgressBar team={makeTeamSummary({})} />
      </MemoryRouter>
    );
    expect(screen.getByText("Team A")).toBeInTheDocument();
    expect(screen.getByText("70%")).toBeInTheDocument();
  });

  it("sets the progress fill width to match the completion percentage", () => {
    render(
      <MemoryRouter>
        <TeamProgressBar team={makeTeamSummary({ progress: { total: 4, completed: 1, inProgress: 1, notStarted: 2, completionPercent: 25 } })} />
      </MemoryRouter>
    );
    const track = screen.getByLabelText("Team A progress");
    const fill = track.firstChild as HTMLElement;
    expect(fill.style.width).toBe("25%");
  });

  it("shows an error indicator instead of a percentage when the team failed to load", () => {
    render(
      <MemoryRouter>
        <TeamProgressBar team={makeTeamSummary({ status: "error", progress: null })} />
      </MemoryRouter>
    );
    expect(screen.getByText("⚠ error")).toBeInTheDocument();
  });
});
