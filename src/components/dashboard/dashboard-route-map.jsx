import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Box,
  Button,
  IconButton,
  LinearProgress,
  Paper,
  Typography,
} from "@mui/material";
import FocusTrap from "@mui/material/Unstable_TrapFocus";
import FullscreenRounded from "@mui/icons-material/FullscreenRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import AddRounded from "@mui/icons-material/AddRounded";
import RemoveRounded from "@mui/icons-material/RemoveRounded";
import CenterFocusStrongRounded from "@mui/icons-material/CenterFocusStrongRounded";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getLeadRouteColor } from "../../shared/helpers/lead-map-points";
import { useDashboardRoutes } from "../../shared/hooks/use-dashboard-routes";
import { createRouteMarker } from "../../shared/ui/route-marker";

function MapViewport({ routes, selectedLeadId, category, onSelectLead }) {
  const { t } = useTranslation();
  const map = useMap();
  const lastFit = useRef(null);
  const controls = useCallback((element) => {
    if (!element) return;
    L.DomEvent.disableClickPropagation(element);
    L.DomEvent.disableScrollPropagation(element);
  }, []);
  const allBounds = useMemo(
    () =>
      L.latLngBounds(
        routes.flatMap(({ points }) => points.map(({ position }) => position)),
      ),
    [routes],
  );
  const selectedRoute = routes.find(
    ({ lead }) => String(lead.id) === String(selectedLeadId),
  );
  const selectedBounds = selectedRoute
    ? L.latLngBounds(selectedRoute.points.map(({ position }) => position))
    : allBounds;
  const fitBounds = useCallback(
    (bounds, animate = false) => {
      if (!bounds.isValid()) return;
      map.stop();
      map.fitBounds(bounds, {
        paddingTopLeft: [45, 65],
        paddingBottomRight: [45, 45],
        maxZoom: 12,
        animate,
        duration: 0.4,
      });
    },
    [map],
  );

  useEffect(() => {
    const viewKey = `${category}:${selectedLeadId ?? "all"}`;
    if (!selectedBounds.isValid() || lastFit.current === viewKey) return;
    fitBounds(
      selectedBounds,
      lastFit.current !== null &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    lastFit.current = viewKey;
  }, [category, selectedLeadId, selectedBounds, fitBounds]);

  useEffect(() => {
    let frame;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => map.invalidateSize({ pan: false }));
    });
    observer.observe(map.getContainer());
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [map]);

  return (
    <Paper
      ref={controls}
      elevation={0}
      sx={{
        position: "absolute",
        top: 12,
        right: 12,
        zIndex: 800,
        p: 0.5,
        display: "flex",
        flexDirection: "column",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2.5,
        "& .MuiIconButton-root": { width: 40, height: 40 },
      }}
    >
      <IconButton
        aria-label={t("dashboard.zoomIn")}
        onClick={() => map.zoomIn()}
      >
        <AddRounded />
      </IconButton>
      <IconButton
        aria-label={t("dashboard.zoomOut")}
        onClick={() => map.zoomOut()}
      >
        <RemoveRounded />
      </IconButton>
      <IconButton
        aria-label={t("dashboard.fitAll")}
        disabled={!allBounds.isValid()}
        onClick={() => {
          onSelectLead(null);
          fitBounds(allBounds);
        }}
      >
        <CenterFocusStrongRounded />
      </IconButton>
    </Paper>
  );
}

export default function DashboardRouteMap({
  category,
  leads,
  loading,
  initialized,
  selectedLeadId,
  hoveredLeadId,
  onSelectLead,
  onHoverLead,
}) {
  const { t } = useTranslation();
  const { routes, loading: routesLoading } = useDashboardRoutes(leads);
  const [expanded, setExpanded] = useState(false);
  const toggleButton = useRef(null);
  const selectedLead = leads.find(
    (lead) => String(lead.id) === String(selectedLeadId),
  );
  const highlightedLeadId = hoveredLeadId ?? selectedLeadId;

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    const returnFocus = toggleButton.current;
    document.body.style.overflow = "hidden";
    toggleButton.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      returnFocus?.focus({ preventScroll: true });
    };
  }, [expanded]);

  return (
    <FocusTrap open={expanded}>
      <Paper
        component="section"
        variant="outlined"
        role={expanded ? "dialog" : undefined}
        aria-modal={expanded ? true : undefined}
        aria-labelledby="dashboard-route-map-title"
        onKeyDown={(event) => {
          if (expanded && event.key === "Escape") {
            event.stopPropagation();
            setExpanded(false);
          }
        }}
        sx={{
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          height: { xs: 460, lg: 650 },
          borderRadius: 3,
          overflow: "hidden",
          ...(expanded && {
            position: "fixed",
            inset: 0,
            zIndex: "modal",
            height: "100dvh",
            borderRadius: 0,
            border: 0,
          }),
        }}
      >
        <Box
          sx={{
            p: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid",
            borderColor: "divider",
            gap: 1,
          }}
        >
          <Box>
            <Typography
              component="h3"
              id="dashboard-route-map-title"
              sx={{ fontSize: 16, fontWeight: 600 }}
            >
              {t("dashboard.mapTitle")}
            </Typography>
            <Typography
              sx={{ fontSize: 12, color: "text.secondary", mt: 0.25 }}
            >
              {t(
                category === "finished" ? "leads.finished" : "leads.unfinished",
              )}
            </Typography>
          </Box>
          <IconButton
            ref={toggleButton}
            aria-label={t(
              expanded ? "dashboard.collapseMap" : "dashboard.expandMap",
            )}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? <CloseRounded /> : <FullscreenRounded />}
          </IconButton>
        </Box>
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            position: "relative",
            isolation: "isolate",
          }}
        >
          <MapContainer
            center={[48.0196, 66.9237]}
            zoom={5}
            minZoom={2}
            maxZoom={18}
            zoomControl={false}
            scrollWheelZoom={false}
            style={{
              height: "100%",
              width: "100%",
              background: "#EDF2F7",
              zIndex: 0,
            }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=cb1_33bl_1_e67a46f1e67e6cbad8143c4e"
            />
            <MapViewport
              routes={routes}
              selectedLeadId={selectedLeadId}
              category={category}
              onSelectLead={onSelectLead}
            />
            {routes.map((route) => {
              const id = String(route.lead.id);
              const selected = id === String(selectedLeadId);
              const highlighted = id === String(highlightedLeadId);
              const color = getLeadRouteColor(route.lead.status);
              const opacity =
                highlightedLeadId == null || highlighted ? 0.9 : 0.2;
              return (
                <Fragment key={id}>
                  <Polyline
                    positions={route.coordinates}
                    pathOptions={{
                      color,
                      weight: highlighted ? 6 : 4,
                      opacity,
                      dashArray: route.approximate ? "7 8" : undefined,
                    }}
                    eventHandlers={{
                      click: () => onSelectLead(route.lead.id),
                      mouseover: () => onHoverLead(route.lead.id),
                      mouseout: () => onHoverLead(null),
                    }}
                  >
                    <Tooltip sticky>
                      <strong>
                        {t("lead.number", { value: route.lead.num ?? "—" })}
                      </strong>
                      <br />
                      {route.points[0].address} → {route.points.at(-1).address}
                      {route.error && (
                        <>
                          <br />
                          {t("map.routeError")}
                        </>
                      )}
                    </Tooltip>
                  </Polyline>
                  {route.points.map((point) => (
                    <Marker
                      key={point.label}
                      position={point.position}
                      icon={createRouteMarker(point.label, route.lead.num, color)}
                      opacity={opacity}
                      zIndexOffset={selected ? 1000 : 0}
                      eventHandlers={{
                        click: () => onSelectLead(route.lead.id),
                      }}
                    >
                      <Tooltip>
                        {t("lead.number", { value: route.lead.num ?? "—" })}
                        <br />
                        {point.address || t("lead.noAddress")}
                      </Tooltip>
                    </Marker>
                  ))}
                </Fragment>
              );
            })}
          </MapContainer>
          {(loading || !initialized || routesLoading) && (
            <LinearProgress
              aria-label={t("map.loading")}
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                zIndex: 900,
              }}
            />
          )}
          {initialized && !loading && !routes.length && (
            <Alert
              severity="info"
              sx={{
                position: "absolute",
                bottom: 16,
                left: 16,
                right: 16,
                zIndex: 900,
              }}
            >
              {t(leads.length ? "dashboard.noRoutes" : "leads.empty")}
            </Alert>
          )}
          {routes.some((route) => route.error) && (
            <Alert
              severity="warning"
              sx={{
                position: "absolute",
                bottom: 12,
                left: 12,
                right: 12,
                zIndex: 900,
                fontSize: 12,
              }}
            >
              {t("map.routeError")}
            </Alert>
          )}
        </Box>
        {selectedLead && (
          <Box
            sx={{
              p: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography sx={{ px: 1, fontSize: 13, fontWeight: 600 }}>
              {t("lead.number", { value: selectedLead.num ?? "—" })}
            </Typography>
            <Button size="small" onClick={() => onSelectLead(null)}>
              {t("dashboard.clearSelection")}
            </Button>
          </Box>
        )}
      </Paper>
    </FocusTrap>
  );
}
