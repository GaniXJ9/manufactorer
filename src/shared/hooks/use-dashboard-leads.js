import { useCallback, useEffect, useSyncExternalStore } from "react";
import { createDashboardLeadsStore } from "../helpers/dashboard-leads-store";
import { getLeads } from "../api/leads";

const dashboardLeadsStore = createDashboardLeadsStore(getLeads);

export function useDashboardLeads(category) {
  const snapshot = useSyncExternalStore(dashboardLeadsStore.subscribe, dashboardLeadsStore.getSnapshot);
  const loadMore = useCallback(() => dashboardLeadsStore.loadMore(category), [category]);

  useEffect(() => {
    if (!dashboardLeadsStore.getSnapshot()[category].initialized) loadMore();
  }, [category, loadMore]);

  return { ...snapshot[category], loadMore };
}
