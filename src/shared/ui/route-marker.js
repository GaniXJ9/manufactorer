import L from "leaflet";
import "./route-marker.css";

export function createRouteMarker(label, leadNumber, color = "#1976d2") {
  const marker = document.createElement("div");
  marker.className = "route-marker";
  marker.style.setProperty("--route-marker-color", color);

  const circle = document.createElement("div");
  circle.className = "route-marker__circle";

  const letter = document.createElement("span");
  letter.className = `route-marker__label${String(label).length > 1 ? " route-marker__label--waypoint" : ""}`;
  letter.textContent = label;

  const number = document.createElement("span");
  number.className = "route-marker__number";
  number.textContent = `#${leadNumber ?? "—"}`;
  number.title = number.textContent;

  circle.append(letter, number);
  marker.append(circle);

  return L.divIcon({
    className: "route-marker-wrapper",
    html: marker,
    iconSize: [30, 48],
    iconAnchor: [15, 48],
    tooltipAnchor: [0, -40],
  });
}
