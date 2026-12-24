import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import RootLayout from "../../components/layout/root-layout";
import FormControllerInput from "../../shared/input/form-controller-input";
import PrimaryButton from "../../shared/primary-button";
import {
  deleteAvatar,
  getProfile,
  updateProfile,
  uploadAvatar,
} from "../../shared/api/profile";
import ProfileAvatar from "../../components/profile/profile-avatar";
import DeleteAccountCard from "../../components/profile/delete-account-card";

const sections = [
  {
    title: "profile.companySection",
    fields: [
      {
        name: "company_name",
        label: "profile.companyName",
        autoComplete: "organization",
      },
      { name: "company_bin", label: "profile.companyBin", numeric: true },
      {
        name: "company_address",
        label: "profile.companyAddress",
        autoComplete: "street-address",
      },
    ],
  },
  {
    title: "profile.bankSection",
    fields: [
      { name: "company_account", label: "profile.iban" },
      { name: "company_bik", label: "profile.bik" },
    ],
  },
  {
    title: "profile.personalSection",
    fields: [
      { name: "person_fio", label: "profile.fullName", autoComplete: "name" },
      {
        name: "person_phone",
        label: "profile.phone",
        type: "tel",
        autoComplete: "tel",
      },
      {
        name: "email",
        label: "profile.email",
        type: "email",
        autoComplete: "email",
      },
      { name: "person_iin", label: "profile.iin", numeric: true },
    ],
  },
  {
    title: "profile.identitySection",
    fields: [
      { name: "person_document_number", label: "profile.documentNumber" },
      { name: "person_issue_country", label: "profile.issueCountry" },
      { name: "person_document_issue_date", label: "profile.issueDate", type: "date" },
      { name: "person_document_issued_by", label: "profile.issuedBy" },
    ],
  },
];

const fields = sections.flatMap((section) => section.fields);
const defaultValues = Object.fromEntries(fields.map(({ name }) => [name, ""]));

const profileCardSx = {
  width: "70%",
  mx: "auto",
  minWidth: 0,
  p: { xs: 2, sm: 3 },
  border: "1px solid",
  borderColor: "grey.200",
  borderRadius: 6,
  boxShadow: "0 1px 3px rgba(23, 43, 77, 0.08)",
};

const Profile = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [avatar, setAvatar] = useState("");
  const [avatarDraft, setAvatarDraft] = useState(undefined);
  const avatarPreview = useRef(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const saveController = useRef(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, isDirty },
  } = useForm({ defaultValues });

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      setLoading(true);
      setLoadError("");
      try {
        const { data } = await getProfile(controller.signal);
        if (controller.signal.aborted) return;
        reset(
          Object.fromEntries(
            fields.map(({ name }) => [name, data[name] ?? ""]),
          ),
        );
        setAvatar(data.avatar || "");
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadError(
          error.response?.data?.message || error.message || "profile.loadError",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadProfile();
    return () => controller.abort();
  }, [reset, retryKey]);

  useEffect(
    () => () => {
      saveController.current?.abort();
      if (avatarPreview.current) URL.revokeObjectURL(avatarPreview.current);
    },
    [],
  );

  const changeAvatar = (file) => {
    if (avatarPreview.current) URL.revokeObjectURL(avatarPreview.current);
    avatarPreview.current = file ? URL.createObjectURL(file) : null;
    setPreviewUrl(avatarPreview.current || "");
    setAvatarDraft(file);
    setSaved(false);
    setSaveError("");
  };

  const saveProfile = async (values) => {
    if (saveController.current || avatarBusy || isDeleting) return;
    const controller = new AbortController();
    saveController.current = controller;
    setSaveError("");
    setSaved(false);
    try {
      const payload = Object.fromEntries(
        fields.map(({ name }) => [name, values[name]]),
      );
      await updateProfile(payload, controller.signal);
      if (controller.signal.aborted) return;
      if (avatarDraft !== undefined) {
        if (avatarDraft) await uploadAvatar(avatarDraft, controller.signal);
        else await deleteAvatar(controller.signal);
        if (controller.signal.aborted) return;
      }
      const { data } = await getProfile(controller.signal);
      if (controller.signal.aborted) return;
      setAvatar(data.avatar || "");
      setAvatarDraft(undefined);
      if (avatarPreview.current) URL.revokeObjectURL(avatarPreview.current);
      avatarPreview.current = null;
      setPreviewUrl("");
      reset(values);
      setSaved(true);
    } catch (error) {
      if (controller.signal.aborted) return;
      setSaveError(
        error.response?.data?.message || error.message || "profile.saveError",
      );
    } finally {
      saveController.current = null;
    }
  };

  return (
    <RootLayout sx={{ px: { xs: 2, sm: 3, md: 4 }, pt: 13, pb: 4 }}>
      <Paper
        component="section"
        aria-labelledby="profile-title"
        elevation={0}
        sx={profileCardSx}
      >
        <Box component="header" sx={{ mb: 3 }}>
          <Typography
            component="h1"
            variant="h5"
            id="profile-title"
            sx={{ mb: 0.5 }}
          >
            {t("nav.profile")}
          </Typography>
          <Typography>{t("profile.subtitle")}</Typography>
        </Box>
        {loading && <CircularProgress aria-label={t("profile.loading")} />}
        {!loading && loadError && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={() => setRetryKey((value) => value + 1)}
              >
                {t("common.retry")}
              </Button>
            }
          >
            {t(loadError)}
          </Alert>
        )}
        {!loading && !loadError && (
          <>
            <ProfileAvatar
              avatar={avatarDraft === undefined ? avatar : previewUrl}
              onChange={changeAvatar}
              disabled={isSubmitting || isDeleting}
              onBusyChange={setAvatarBusy}
            />
            <Box
              component="form"
              onSubmit={(event) => handleSubmit(saveProfile)(event)}
              onChange={() => {
                setSaved(false);
                setSaveError("");
              }}
            >
              <Box
                component="fieldset"
                disabled={isSubmitting || avatarBusy || isDeleting}
                sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}
              >
                <Stack spacing={3}>
                  {sections.map(
                    ({ title, fields: sectionFields }, sectionIndex) => (
                      <Stack
                        component="section"
                        spacing={2}
                        key={title}
                        aria-labelledby={`profile-section-${sectionIndex}`}
                      >
                        <Typography
                          component="h2"
                          variant="body1"
                          id={`profile-section-${sectionIndex}`}
                        >
                          {t(title)}
                        </Typography>
                        {sectionFields.map(
                          ({ name, label, numeric, ...props }) => (
                            <FormControllerInput
                              key={name}
                              name={name}
                              label={t(label)}
                              control={control}
                              fullWidth
                              rules={
                                numeric
                                  ? {
                                      pattern: {
                                        value: /^\d{12}$/,
                                        message: "profile.twelveDigits",
                                      },
                                    }
                                  : undefined
                              }
                              slotProps={
                                numeric
                                  ? {
                                      htmlInput: {
                                        inputMode: "numeric",
                                        maxLength: 12,
                                      },
                                    }
                                  : undefined
                              }
                              {...props}
                            />
                          ),
                        )}
                      </Stack>
                    ),
                  )}
                  {saveError && <Alert severity="error">{t(saveError)}</Alert>}
                  {saved && (
                    <Alert severity="success">{t("profile.saved")}</Alert>
                  )}
                  <PrimaryButton
                    type="submit"
                    text={
                      isSubmitting ? t("profile.saving") : t("profile.save")
                    }
                    isLoading={isSubmitting}
                    disabled={
                      (!isDirty && avatarDraft === undefined) || avatarBusy
                    }
                    sx={{ alignSelf: "flex-start" }}
                  />
                </Stack>
              </Box>
            </Box>
          </>
        )}
      </Paper>
      <DeleteAccountCard
        sx={{ ...profileCardSx, mt: 3 }}
        disabled={loading || Boolean(loadError) || isSubmitting || avatarBusy}
        onDeletingChange={setIsDeleting}
      />
    </RootLayout>
  );
};

export default Profile;
