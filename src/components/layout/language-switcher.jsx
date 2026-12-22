import { useTranslation } from "react-i18next";
import { MenuItem, Select } from "@mui/material";
import { getDirection } from "../../i18n/languages";
import { useLanguagePreference } from "../../shared/hooks/use-language-preference";

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { languages, currentLanguage: language, isSaving, loadError, saveError, changeLanguage } = useLanguagePreference();

  const selectedLanguage = languages.some(({ code }) => code === language)
    ? language
    : "";

  const handleChange = (event) => {
    changeLanguage(event.target.value);
  };

  return (
    <Select
      size="small"
      value={selectedLanguage}
      onChange={handleChange}
      disabled={isSaving || !languages.length}
      error={loadError || saveError}
      title={loadError ? t("errors.action") : saveError ? t("settings.languageSaveFailed") : undefined}
      displayEmpty
      renderValue={(value) => (value || language).toUpperCase()}
      inputProps={{ "aria-label": t("language.select") }}
      MenuProps={{
        slotProps: {
          paper: {
            sx: { mt: 1, minWidth: 160, maxHeight: "min(640px, 80vh)" },
          },
          list: { "aria-label": t("language.list") },
        },
      }}
      sx={{
        width: 72,
        height: 40,
        flexShrink: 0,
        color: "primary.main",
        bgcolor: "background.paper",
        fontSize: 14,
        fontWeight: 600,
        "& .MuiSelect-select": { py: 1, pl: 1.25 },
      }}
    >
      {languages.map(({ code, label }) => (
        <MenuItem key={code} value={code}>
          <span lang={code} dir={getDirection(code)}>
            {label}
          </span>
        </MenuItem>
      ))}
    </Select>
  );
}
