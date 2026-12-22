import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMatches } from "react-router-dom";
import { useLeadsContext } from "../../app/context/leads/use-leads-context";

export function DocumentTitleManager() {
  const { t } = useTranslation();
  const matches = useMatches();
  const { lead, leadLoading, leadError } = useLeadsContext();
  const match = matches.findLast((item) => item.handle?.title);
  const titleKey = match?.handle.title || "nav.home";
  const hasCurrentLead = titleKey === "nav.lead"
    && !leadLoading
    && !leadError
    && String(lead?.id) === match?.params.id
    && lead?.num != null
    && lead.num !== "";
  const title = hasCurrentLead
    ? t("lead.number", { value: lead.num })
    : t(titleKey);

  useEffect(() => {
    document.title = title;
  }, [title]);

  return null;
}
