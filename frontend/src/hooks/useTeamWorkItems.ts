import { useEffect, useState } from "react";
import { fetchTeamWorkItems } from "../services/api";
import type { TeamWorkItemsResponse } from "../types/dashboard";

export interface UseTeamWorkItemsResult {
  data: TeamWorkItemsResponse | null;
  loading: boolean;
  error: string | null;
}

export function useTeamWorkItems(teamId: string | undefined): UseTeamWorkItemsResult {
  const [data, setData] = useState<TeamWorkItemsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teamId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchTeamWorkItems(teamId)
      .then((response) => {
        if (!cancelled) setData(response);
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
  }, [teamId]);

  return { data, loading, error };
}
