import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Chip,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import RenderStatus from "../../shared/ui/render-status";
import { getLeadMapPoints } from "../../shared/helpers/lead-map-points";

export default function DashboardLeadList({
  category,
  data,
  selectedLeadId,
  hoveredLeadId,
  onSelectLead,
  onHoverLead,
}) {
  const { t } = useTranslation();
  const scrollRoot = useRef(null);
  const sentinel = useRef(null);
  const itemElements = useRef(new Map());
  const { leads, count, loading, initialized, hasMore, error, loadMore } = data;

  useEffect(() => {
    if (
      !hasMore ||
      loading ||
      error ||
      !initialized ||
      !window.IntersectionObserver
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore();
      },
      { root: scrollRoot.current, rootMargin: "0px 0px 200px 0px" },
    );
    if (sentinel.current) observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, loading, error, initialized, loadMore, leads.length]);

  useEffect(() => {
    const root = scrollRoot.current;
    if (root) root.scrollTop = 0;
  }, [category]);

  useEffect(() => {
    const item = itemElements.current.get(String(selectedLeadId));
    const root = scrollRoot.current;
    if (!item || !root) return;
    const bounds = item.getBoundingClientRect();
    const viewport = root.getBoundingClientRect();
    if (bounds.top < viewport.top || bounds.bottom > viewport.bottom) {
      root.scrollBy({
        top: bounds.top - viewport.top - 8,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    }
  }, [selectedLeadId]);

  return (
    <Paper
      component="section"
      aria-labelledby="dashboard-lead-list-title"
      variant="outlined"
      sx={{
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        height: { xs: 460, lg: 650 },
        borderRadius: 3,
        overflow: "hidden",
      }}
    >
      <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "divider" }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <Typography
            component="h3"
            id="dashboard-lead-list-title"
            sx={{ fontSize: 16, fontWeight: 600 }}
          >
            {t(category === "finished" ? "leads.finished" : "leads.unfinished")}
          </Typography>
          {initialized && !error && <Chip size="small" label={count} />}
        </Stack>
        <Typography sx={{ mt: 0.5, fontSize: 12, color: "text.secondary" }}>
          {t("dashboard.selectLead")}
        </Typography>
      </Box>
      <Box
        ref={scrollRoot}
        aria-busy={loading || !initialized}
        sx={{
          flex: 1,
          minHeight: 0,
          p: 1.5,
          overflowY: "auto",
          overscrollBehavior: "contain",
          scrollbarGutter: "stable",
        }}
      >
        <Stack
          spacing={1.25}
          component="ul"
          sx={{ listStyle: "none", m: 0, p: 0 }}
        >
          {leads.map((lead) => {
            const selected = String(lead.id) === String(selectedLeadId);
            const highlighted =
              selected || String(lead.id) === String(hoveredLeadId);
            return (
              <Box
                component="li"
                key={lead.id}
                ref={(element) => {
                  if (element)
                    itemElements.current.set(String(lead.id), element);
                  else itemElements.current.delete(String(lead.id));
                }}
                onMouseEnter={() => onHoverLead(lead.id)}
                onMouseLeave={() => onHoverLead(null)}
                sx={{
                  border: "1px solid",
                  borderColor: highlighted ? "primary.main" : "divider",
                  borderRadius: 2.5,
                  bgcolor: selected ? "primary.light" : "background.paper",
                  transition: "background-color 180ms, border-color 180ms",
                  overflow: "hidden",
                }}
              >
                <ButtonBase
                  onClick={() => onSelectLead(lead.id)}
                  aria-pressed={selected}
                  sx={{
                    display: "block",
                    width: "100%",
                    textAlign: "start",
                    p: 1.5,
                    "&.Mui-focusVisible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: -2,
                    },
                  }}
                >
                  <Stack spacing={1}>
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "primary.main",
                      }}
                    >
                      {t("lead.number", { value: lead.num ?? "—" })}
                    </Typography>
                    <RenderStatus status={lead.status} />
                    {["from_location", "to_location"].map((key, index) => (
                      <Box key={key}>
                        <Typography
                          sx={{ fontSize: 11, color: "text.secondary" }}
                        >
                          {t(index ? "lead.to" : "lead.from")}
                        </Typography>
                        <Typography
                          sx={{ fontSize: 13, overflowWrap: "anywhere" }}
                        >
                          {[lead[key]?.city, lead[key]?.address]
                            .filter(Boolean)
                            .join(", ") || t("lead.noAddress")}
                        </Typography>
                      </Box>
                    ))}
                    {lead.customer?.company_name && (
                      <Typography
                        sx={{ fontSize: 12, color: "text.secondary" }}
                      >
                        {lead.customer.company_name}
                      </Typography>
                    )}
                    {!getLeadMapPoints(lead).length && (
                      <Typography sx={{ fontSize: 12, color: "warning.main" }}>
                        {t("dashboard.noCoordinates")}
                      </Typography>
                    )}
                  </Stack>
                </ButtonBase>
                <Button
                  component={RouterLink}
                  to={`/leads/${encodeURIComponent(lead.id)}`}
                  size="small"
                  sx={{ mx: 1, mb: 0.75, minHeight: 36 }}
                >
                  {t("dashboard.details")}
                </Button>
              </Box>
            );
          })}
        </Stack>
        {(loading || !initialized) && (
          <Stack
            spacing={1.25}
            role="status"
            aria-label={t("leads.loading")}
            sx={{ mt: leads.length ? 1.25 : 0 }}
          >
            {Array.from({ length: leads.length ? 1 : 3 }, (_, index) => (
              <Box
                key={index}
                sx={{
                  p: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                }}
              >
                <Skeleton width="40%" />
                <Skeleton width="60%" />
                <Skeleton height={48} />
                <Skeleton width="75%" />
              </Box>
            ))}
          </Stack>
        )}
        {initialized && !loading && !error && !leads.length && (
          <Alert severity="info">{t("leads.empty")}</Alert>
        )}
        {error && (
          <Alert
            severity="error"
            sx={{ mt: 1.5 }}
            action={
              <Button color="inherit" onClick={loadMore}>
                {t("common.retry")}
              </Button>
            }
          >
            {t("errors.leads")}
          </Alert>
        )}
        <Box ref={sentinel} sx={{ minHeight: 1 }}>
          {hasMore && initialized && !loading && !error && (
            <Button fullWidth onClick={loadMore} sx={{ mt: 1 }}>
              {t("dashboard.loadMore")}
            </Button>
          )}
        </Box>
      </Box>
    </Paper>
  );
}
