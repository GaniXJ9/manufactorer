import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { deleteAccount } from "../../shared/api/profile";
import PrimaryButton from "../../shared/primary-button";

export default function DeleteAccountCard({ disabled, onDeletingChange, sx }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const requestController = useRef(null);

  useEffect(() => () => requestController.current?.abort(), []);

  const handleClose = () => {
    if (!requestController.current) setOpen(false);
  };

  const handleDelete = async () => {
    if (disabled || requestController.current) return;
    const controller = new AbortController();
    requestController.current = controller;
    setDeleting(true);
    onDeletingChange(true);
    setError("");

    try {
      const { data } = await deleteAccount(controller.signal);
      if (controller.signal.aborted) return;
      window.location.replace(data?.redirect_url || "/login");
    } catch (error) {
      if (controller.signal.aborted) return;
      setError(error.response?.data?.message || "profile.deleteError");
      setOpen(false);
      setDeleting(false);
      onDeletingChange(false);
    } finally {
      requestController.current = null;
    }
  };

  return (
    <>
      <Paper
        component="section"
        aria-labelledby="delete-account-title"
        elevation={0}
        sx={sx}
      >
        <Stack spacing={2} alignItems="flex-start">
          <Typography component="h2" variant="body1" id="delete-account-title">
            {t("profile.deleteSection")}
          </Typography>
          <PrimaryButton
            type="button"
            variant="outlined"
            error
            startIcon={<DeleteOutlineIcon />}
            disabled={disabled}
            isLoading={deleting}
            text={t(deleting ? "profile.deleting" : "profile.deleteAccount")}
            aria-describedby="delete-account-help"
            onClick={() => {
              setError("");
              setOpen(true);
            }}
            sx={{ px: 3, py: 1, width: 200 }}
          />
          <Typography id="delete-account-help">
            {t("profile.deleteHelp")}
          </Typography>
          {error && (
            <Alert severity="error" sx={{ alignSelf: "stretch" }}>
              {t(error)}
            </Alert>
          )}
        </Stack>
      </Paper>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="delete-account-dialog-title"
        aria-describedby="delete-account-dialog-description"
      >
        <DialogTitle id="delete-account-dialog-title">
          {t("profile.deleteSection")}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-account-dialog-description">
            {t("profile.deleteConfirm")}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <PrimaryButton
            variant="outlined"
            onClick={handleClose}
            disabled={deleting}
            text={t("common.cancel")}
            autoFocus
          />
          <PrimaryButton
            error
            onClick={handleDelete}
            disabled={disabled}
            isLoading={deleting}
            text={t(deleting ? "profile.deleting" : "profile.deleteAccount")}
          />
        </DialogActions>
      </Dialog>
    </>
  );
}
