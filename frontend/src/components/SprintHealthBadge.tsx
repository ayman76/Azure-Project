import type { SprintHealth } from "../types/dashboard";

const LABELS: Record<SprintHealth, string> = {
  ON_TRACK: "On Track",
  AT_RISK: "At Risk",
  BEHIND: "Behind",
  UNKNOWN: "Unknown"
};

const CLASSES: Record<SprintHealth, string> = {
  ON_TRACK: "on-track",
  AT_RISK: "at-risk",
  BEHIND: "behind",
  UNKNOWN: "unknown"
};

export default function SprintHealthBadge({ health }: { health: SprintHealth }) {
  return <span className={`health-badge ${CLASSES[health]}`}>{LABELS[health]}</span>;
}
