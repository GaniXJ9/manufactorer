import { useEffect, useMemo, useRef, useState } from "react";
import { fetchCachedRouteDetails } from "../helpers/route-cache";
import { getLeadMapPoints, getRouteCoordinatesKey } from "../helpers/lead-map-points";

export function useDashboardRoutes(leads) {
  const [geometries, setGeometries] = useState({});
  const requests = useRef(new Map());
  const routes = useMemo(() => leads.flatMap((lead) => {
    const points = getLeadMapPoints(lead);
    if (!points.length) return [];
    const key = getRouteCoordinatesKey(points);
    return [{ lead, points, key }];
  }), [leads]);

  useEffect(() => {
    let cancelled = false;
    const queue = [...new Map(routes.map((route) => [route.key, route])).values()];
    const worker = async () => {
      while (queue.length && !cancelled) {
        const { key } = queue.shift();
        if (!requests.current.has(key)) {
          requests.current.set(key, fetchCachedRouteDetails(key)
            .then((result) => ({ ...result, error: false }))
            .catch(() => ({ error: true })));
        }
        const result = await requests.current.get(key);
        if (!cancelled) setGeometries((previous) => previous[key] === result ? previous : { ...previous, [key]: result });
      }
    };
    // Keep existing routes on the map while fetching new road geometry.
    Promise.all(Array.from({ length: Math.min(3, queue.length) }, worker));
    return () => { cancelled = true; };
  }, [routes]);

  return {
    routes: routes.map((route) => ({
      ...route,
      coordinates: geometries[route.key]?.coordinates || route.points.map(({ position }) => position),
      approximate: !geometries[route.key]?.coordinates,
      error: geometries[route.key]?.error || false,
    })),
    loading: routes.some(({ key }) => !geometries[key]),
  };
}
