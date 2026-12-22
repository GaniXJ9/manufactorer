import { useEffect, useRef, useState } from "react";
import { Box, Button, Tooltip, Typography } from "@mui/material";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import MarkunreadOutlinedIcon from "@mui/icons-material/MarkunreadOutlined";
import { useTranslation } from "react-i18next";

const contactButtonSx = {
  boxShadow: 0,
  fontSize: 12,
  color: "rgb(82, 96, 121)",
  borderRadius: "8px",
  border: "solid 1px rgb(181, 186, 194)",
  fontWeight: 600,
  textTransform: "lowercase",
  minWidth: 0,
  "& .MuiButton-startIcon": { flexShrink: 0 },
  "&:hover": { border: "solid 1px rgb(49, 51, 54)" },
};

export default function SupportContacts() {
  const { t } = useTranslation();
  const supportEmail = window.APP_DATA?.support?.email;
  const supportPhone = window.APP_DATA?.support?.phone;
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const handleCopyPhone = async (event) => {
    event.stopPropagation();

    try {
      await navigator.clipboard.writeText(String(supportPhone));
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      window.location.href = `tel:${supportPhone}`;
    }
  };

  if (!supportEmail && !supportPhone) return null;

  return (
    <Box
      sx={{
        m: 1,
        mt: "auto",
        p: "20px",
        flexShrink: 0,
        background: "rgba(226, 230, 238, 0.4)",
        border: "1px solid rgb(226, 230, 238)",
        borderRadius: 3,
      }}
    >
      <Typography sx={{ fontSize: 15, fontWeight: 600, color: "rgb(22, 36, 62)" }}>
        {t("support.needHelp")}
      </Typography>
      <Typography sx={{ fontWeight: 400, fontSize: 12 }}>
        {t("support.availability")}
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 1, py: 1 }}>
        {supportEmail && (
          <Tooltip title={supportEmail} placement="top" arrow>
            <Button
              component="a"
              href={`mailto:${supportEmail}?subject=${encodeURIComponent(t("support.requestSubject"))}&body=${encodeURIComponent(t("support.requestBody"))}`}
              sx={contactButtonSx}
              startIcon={<MarkunreadOutlinedIcon />}
            >
              <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {supportEmail}
              </Box>
            </Button>
          </Tooltip>
        )}
        {supportPhone && (
          <Tooltip
            title={copied ? t("support.copied") : t("support.copyNumber")}
            placement="top"
            arrow
            open={copied ? true : undefined}
          >
            <Button onClick={handleCopyPhone} sx={contactButtonSx} startIcon={<PhoneOutlinedIcon />}>
              <Box component="span" dir="ltr" sx={{ overflowWrap: "anywhere" }}>
                {supportPhone}
              </Box>
            </Button>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
}
