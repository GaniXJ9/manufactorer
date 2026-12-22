import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Box,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useDashboardLeads } from "../../shared/hooks/use-dashboard-leads";
import DashboardRouteMap from "./dashboard-route-map";
import DashboardLeadList from "./dashboard-lead-list";

export default function DashboardLeads() {
  const { t } = useTranslation();
  const [category, setCategory] = useState("active");
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [hoveredLeadId, setHoveredLeadId] = useState(null);
  const data = useDashboardLeads(category);
  const mapPanel = useRef(null);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("lg"));

  const selectFromList = (id) => {
    setSelectedLeadId(id);
    if (isMobile)
      mapPanel.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
  };

  return (
    <Box
      component="section"
      aria-labelledby="dashboard-leads-title"
      sx={{ mt: 3 }}
    >
      <Stack
        direction="row"
        useFlexGap
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          mb: 2,
        }}
      >
        <Typography
          component="h2"
          id="dashboard-leads-title"
          sx={{ fontSize: 18, fontWeight: 600 }}
        >
          {t("nav.leads")}
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={category === "finished"}
              onChange={(event) => {
                setCategory(event.target.checked ? "finished" : "active");
                setSelectedLeadId(null);
                setHoveredLeadId(null);
              }}
            />
          }
          label={t("leads.finished")}
          sx={{ m: 0, "& .MuiFormControlLabel-label": { fontSize: 14 } }}
        />
      </Stack>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            lg: "minmax(0, 1.7fr) minmax(300px, 1fr)",
          },
          gap: 2,
          alignItems: "stretch",
        }}
      >
        <Box ref={mapPanel} sx={{ minWidth: 0, scrollMarginTop: "80px" }}>
          <DashboardRouteMap
            category={category}
            leads={data.leads}
            loading={data.loading}
            initialized={data.initialized}
            selectedLeadId={selectedLeadId}
            hoveredLeadId={hoveredLeadId}
            onSelectLead={setSelectedLeadId}
            onHoverLead={setHoveredLeadId}
          />
        </Box>
        <DashboardLeadList
          category={category}
          data={data}
          selectedLeadId={selectedLeadId}
          hoveredLeadId={hoveredLeadId}
          onSelectLead={selectFromList}
          onHoverLead={setHoveredLeadId}
        />
      </Box>
    </Box>
  );
}
