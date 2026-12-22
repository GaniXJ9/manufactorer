import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router-dom";
import { Alert, Box, Button, ButtonBase, Paper, Skeleton, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { getLeadStats } from "../../shared/api/leads";
import { getLocale } from "../../i18n/languages";

const categories = [
  { state: "finished", label: "leads.finished", icon: CheckCircleOutlineIcon, color: "#16845B", background: "#E9F6EF" },
  { state: "active", label: "leads.unfinished", icon: LocalShippingOutlinedIcon, color: "#1956CC", background: "#EAF0FC" },
];

export default function LeadStats() {
  const { t, i18n } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getLeadStats(controller.signal)
      .then(({ data }) => {
        if (!controller.signal.aborted) setStats(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  const retry = () => {
    setError(false);
    setLoading(true);
    setRetryKey((value) => value + 1);
  };

  return (
    <Box component="section" aria-labelledby="lead-stats-title" aria-busy={loading}>
      <Typography component="h2" id="lead-stats-title" sx={{ fontSize: 18, fontWeight: 600, mb: 2 }}>
        {t("nav.leads")}
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={retry}>{t("common.retry")}</Button>}>
          {t("leads.statsError")}
        </Alert>
      )}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
        {categories.map(({ state, label, icon: Icon, color, background }) => (
          <Paper key={state} variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
            <ButtonBase
              component={RouterLink}
              to={`/leads?state=${state}`}
              sx={{
                width: "100%",
                p: { xs: 2, sm: 3 },
                display: "flex",
                alignItems: "center",
                gap: 2,
                justifyContent: "space-between",
                textAlign: "start",
                "&:hover": { bgcolor: "action.hover" },
                "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography component="h3" sx={{ color: "text.secondary", fontSize: 15, fontWeight: 500 }}>
                  {t(label)}
                </Typography>
                <Typography component="div" sx={{ mt: 1, fontSize: 36, lineHeight: 1.2, fontWeight: 700, color: "text.primary" }}>
                  {loading ? <Skeleton width={80} /> : error ? "—" : new Intl.NumberFormat(getLocale(i18n.resolvedLanguage)).format(stats?.[state] ?? 0)}
                </Typography>
                <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1, color: "primary.main" }}>
                  <Typography component="span" sx={{ fontSize: 13 }}>{t("common.open")}</Typography>
                  <ArrowForwardIcon sx={(theme) => ({ fontSize: 16, transform: theme.direction === "rtl" ? "scaleX(-1)" : undefined })} />
                </Box>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 3, color, bgcolor: background, display: "flex", flexShrink: 0 }}>
                <Icon sx={{ fontSize: 28 }} />
              </Box>
            </ButtonBase>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
