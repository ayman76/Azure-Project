interface RefreshButtonProps {
  onRefresh: () => void;
  refreshing: boolean;
  lastUpdated: string | null;
}

export default function RefreshButton({ onRefresh, refreshing, lastUpdated }: RefreshButtonProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {lastUpdated && (
        <span className="muted">Last Updated: {new Date(lastUpdated).toLocaleString()}</span>
      )}
      <button className="refresh-button" onClick={onRefresh} disabled={refreshing}>
        {refreshing ? "Refreshing…" : "Refresh"}
      </button>
    </div>
  );
}
