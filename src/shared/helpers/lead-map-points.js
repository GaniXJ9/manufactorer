export function getMapPosition(location) {
  const lat = location?.lat ?? location?.latitude;
  const lon = location?.lon ?? location?.lng ?? location?.longitude;
  if ([lat, lon].some((value) => value == null || String(value).trim() === "")) return null;
  const position = [Number(lat), Number(lon)];
  return position.every(Number.isFinite) && Math.abs(position[0]) <= 90 && Math.abs(position[1]) <= 180
    ? position
    : null;
}

export function getLeadMapPoints(lead) {
  const locations = [lead.from_location, ...(lead.waypoints || []), lead.to_location];
  const points = locations.map((location, index) => ({
    position: getMapPosition(location),
    label: index === 0 ? "A" : index === locations.length - 1 ? "B" : `P${index}`,
    address: location?.address || location?.city || "",
  }));
  return points.every((point) => point.position) ? points : [];
}

export const getRouteCoordinatesKey = (points) => points.map(({ position: [lat, lon] }) => `${lon},${lat}`).join(";");

export function getLeadRouteColor(status) {
  return ({
    finished: "#16845B",
    start_loading: "#EA580C",
    verification_loading: "#65A30D",
    start_unloading: "#7C3AED",
    verification_unloading: "#0F766E",
    emergency_situation: "#DC2626",
  })[status] || "#1956CC";
}
