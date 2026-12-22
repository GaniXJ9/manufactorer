import { useTranslation } from "react-i18next";
import RootLayout from "../../components/layout/root-layout";
import { PageHeading } from "../../components/layout/page-heading";
import LeadStats from "../../components/leads/lead-stats";

const Main = () => {
  const { t } = useTranslation();
  return (
    <RootLayout sx={{ px: { xs: 2, sm: 3 }, pt: 13, pb: 3 }}>
      <PageHeading title={t("nav.home")} subtitle={t("home.subtitle")} />
      <LeadStats />
    </RootLayout>
  );
};

export default Main;
