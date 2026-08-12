import type { Achievement } from "../types/dashboard";

interface AchievementsListProps {
  delivered: Achievement[];
  upcoming: Achievement[];
}

function AchievementRow({ achievement }: { achievement: Achievement }) {
  return (
    <li>
      <span className="achievement-check">{achievement.delivered ? "✓" : "•"}</span>
      {achievement.title}
      <div className="achievement-meta">
        #{achievement.id} · {achievement.team} · {achievement.workItemType} · {achievement.state}
        {achievement.category ? ` · ${achievement.category}` : ""}
        {achievement.tags.map((tag) => (
          <span className="tag-pill" key={tag}>
            {tag}
          </span>
        ))}
      </div>
    </li>
  );
}

export default function AchievementsList({ delivered, upcoming }: AchievementsListProps) {
  return (
    <div>
      <div className="section">
        <h2>Delivered Achievements</h2>
        {delivered.length === 0 ? (
          <p className="muted">No delivered business achievements match the current filters.</p>
        ) : (
          <ul className="achievement-list">
            {delivered.map((achievement) => (
              <AchievementRow achievement={achievement} key={achievement.id} />
            ))}
          </ul>
        )}
      </div>
      {upcoming.length > 0 && (
        <div className="section">
          <h2>Upcoming Achievements</h2>
          <ul className="achievement-list">
            {upcoming.map((achievement) => (
              <AchievementRow achievement={achievement} key={achievement.id} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
