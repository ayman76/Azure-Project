import { useCallback, useEffect, useState } from "react";
import { fetchDashboard, triggerRefresh } from "../services/api";
import type { DashboardSummary } from "../types/dashboard";

export interface UseDashboardResult {
  data: DashboardSummary | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useDashboard(): UseDashboardResult {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchDashboard()
      .then((summary) => {
        if (!cancelled) setData(summary);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const summary = await triggerRefresh();
      setData(summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh dashboard.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  return { data, loading, refreshing, error, refresh };
}
