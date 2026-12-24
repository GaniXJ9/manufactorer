import { useTranslation } from "react-i18next";
import { Alert, Box, CircularProgress, FormControlLabel, InputAdornment, Pagination, Paper, Stack, Switch } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RootLayout from "../../components/layout/root-layout";
import { PageHeading } from "../../components/layout/page-heading";
import LeadCard from "../../components/leads/lead-card";
import ViewTabs from "../../shared/view-tabs";
import FormInput from "../../shared/input/form-input";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getLeadListParams } from "../../shared/helpers/lead-list-params";
import { useLeadsContext } from "../../app/context/leads/use-leads-context";
import { VIEWS } from "../../shared/const/view";
import LeadsTable from "../../components/leads/leads-table";
import PrimaryButton from "../../shared/primary-button";

const Leads = () => {
  const { t } = useTranslation();
  const [view, setView] = useState(VIEWS.table);
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({ customer_id: searchParams.get("customer_id") || "" });
  const [retryKey, setRetryKey] = useState(0);
  const params = useMemo(() => getLeadListParams(searchParams), [searchParams]);
  const { leads, loading, error, pagination, fetchLeads } = useLeadsContext();

  useEffect(() => {
    const controller = new AbortController();
    fetchLeads(params, controller.signal);
    return () => controller.abort();
  }, [params, fetchLeads, retryKey]);

  const updateParams = (changes) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.delete("date_from");
      next.delete("date_to");
      Object.entries(changes).forEach(([key, value]) => {
        if (value === "") next.delete(key);
        else next.set(key, String(value));
      });
      return next;
    });
  };

  const applyFilters = (event) => {
    event.preventDefault();
    setSearch("");
    updateParams({ customer_id: filters.customer_id.trim(), page: 1 });
  };

  const resetFilters = () => {
    setFilters({ customer_id: "" });
    setSearch("");
    updateParams({ customer_id: "", page: 1 });
  };

  const query = search.trim().toLocaleLowerCase();
  const visibleLeads = leads.filter((lead) =>
    [lead.num, lead.customer?.company_name, lead.customer?.name, lead.driver?.fio,
      lead.from_location?.city, lead.from_location?.address,
      lead.to_location?.city, lead.to_location?.address]
      .some((value) => String(value ?? "").toLocaleLowerCase().includes(query)),
  );

  const changePage = (page) => {
    setSearch("");
    updateParams({ page });
  };

  const isCardView = view === VIEWS.cards;
  const isTableView = view === VIEWS.table;
  const page = params.page || 1;
  const pageCount = Math.max(1, Math.ceil(pagination.count / pagination.per_page));

  return (
    <RootLayout sx={{ px: { xs: 2, sm: 3 }, pt: 13, pb: 3 }}>
      <PageHeading
        title={t("nav.leads")}
        subtitle={t("leads.subtitle")}
        sx={{
          mb: 2.5,
          "& h1": { fontSize: { xs: 24, sm: 26 } },
          "& p": { fontSize: 14, mt: 0.5 },
        }}
      />

      <Paper
        component="form"
        onSubmit={applyFilters}
        variant="outlined"
        sx={{
          width: "100%",
          minWidth: 0,
          p: 2,
          borderRadius: 4,
          borderColor: "divider",
          containerType: "inline-size",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
          <ViewTabs
            view={view}
            setView={setView}
            sx={{
              width: "auto",
              mx: 0,
              "& .MuiToggleButton-root": {
                width: 40,
                height: 40,
                p: 0,
                borderRadius: 1,
              },
              "& .MuiSvgIcon-root": { fontSize: 18 },
            }}
          />
          <FormControlLabel
            control={
              <Switch
                checked={params.state === "finished"}
                onChange={(event) => {
                  setSearch("");
                  updateParams({ state: event.target.checked ? "finished" : "active", page: 1 });
                }}
              />
            }
            label={t("leads.finished")}
            sx={{ m: 0, "& .MuiFormControlLabel-label": { fontSize: 14 } }}
          />
          <Stack direction="row" spacing={1} useFlexGap sx={{ ml: "auto", flexWrap: "wrap" }}>
            <PrimaryButton type="submit" size="small" disabled={loading} text={t("leads.apply")} sx={{ minHeight: 36, px: 2, fontSize: 13, fontWeight: 500 }} />
            <PrimaryButton type="button" size="small" variant="outlined" onClick={resetFilters} disabled={loading} text={t("leads.reset")} sx={{ minHeight: 36, px: 2, fontSize: 13 }} />
          </Stack>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: 2,
            "@container (min-width: 560px)": {
              gridTemplateColumns: "minmax(0, 3fr) minmax(0, 1fr)",
            },
            "& .MuiOutlinedInput-root": { height: 40, fontSize: 14 },
            "& .MuiInputLabel-root": { fontSize: 14 },
          }}
        >
          <FormInput
            size="small"
            label={t("leads.search")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
            fullWidth
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: "text.secondary", fontSize: 18 }} /></InputAdornment> } }}
            sx={{
              minWidth: 0,
            }}
          />
          <FormInput
            size="small"
            label={t("leads.customerId")}
            value={filters.customer_id}
            onChange={(event) => setFilters({ ...filters, customer_id: event.target.value })}
            fullWidth
          />
        </Box>
      </Paper>

      <Box sx={{ mt: 3, mx: "auto", width: { xs: "100%", sm: isCardView ? "60%" : "100%" } }}>
        {loading && <CircularProgress aria-label={t("leads.loading")} />}
        {!loading && error && <Alert severity="error" action={<PrimaryButton variant="text" color="inherit" onClick={() => setRetryKey((value) => value + 1)} text={t("common.retry")} />}>{t(error)}</Alert>}
        {!loading && !error && visibleLeads.length === 0 && (
          <Alert severity="info">{t("common.empty")}</Alert>
        )}
        {!loading && !error && visibleLeads.length > 0 && isCardView && (
          <Stack spacing={2}>
            {visibleLeads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} />
            ))}
          </Stack>
        )}

        {!loading && !error && visibleLeads.length > 0 && isTableView && <LeadsTable leads={visibleLeads} />}
      </Box>
      {!error && (leads.length > 0 || page > 1) && (
        <Pagination
          count={pageCount}
          page={page}
          onChange={(_, nextPage) => changePage(nextPage)}
          disabled={loading}
          color="primary"
          shape="rounded"
          size="medium"
          aria-label={t("leads.pages")}
          sx={{
            mx: "auto",
            mb: 2,
            mt: isCardView ? 2 : 0,
            width: { xs: "100%", sm: isCardView ? "60%" : "100%" },
            minHeight: 48,
            py: 1,
            px: 1,
            bgcolor: "#f5f7fa",
            borderTop: "1px solid",
            borderColor: "divider",
            "& .MuiPagination-ul": {
              justifyContent: "center",
              flexWrap: "wrap",
              rowGap: 1,
            },
            "& .MuiPaginationItem-root": {
              minWidth: 32,
              height: 32,
              mx: 0.25,
              borderRadius: "5px",
              fontSize: 15,
              color: "#182230",
            },
            "& .MuiPaginationItem-root.Mui-selected": {
              bgcolor: "#1955d4",
              color: "#ffffff",
              "&:hover": { bgcolor: "#164bbd" },
            },
          }}
        />
      )}
    </RootLayout>
  );
};

export default Leads;
