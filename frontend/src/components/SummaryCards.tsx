import type { DashboardSummary } from "../types/dashboard";

export default function SummaryCards({ summary }: { summary: DashboardSummary }) {
  const cards = [
    { label: "Teams", value: summary.teamsCount },
    { label: "Active Sprints", value: summary.activeSprintsCount },
    { label: "Work Items", value: summary.totalWorkItems },
    { label: "Completed", value: summary.completedWorkItems },
    { label: "Completion", value: `${summary.overallCompletionPercent}%` },
    {
      label: "Story Points",
      value: summary.totalStoryPoints > 0 ? `${summary.completedStoryPoints}/${summary.totalStoryPoints}` : "N/A"
    },
    { label: "Achievements", value: summary.businessAchievementsCount }
  ];

  return (
    <div className="summary-cards">
      {cards.map((card) => (
        <div className="summary-card" key={card.label}>
          <span className="value">{card.value}</span>
          <span className="label">{card.label}</span>
        </div>
      ))}
    </div>
  );
}
