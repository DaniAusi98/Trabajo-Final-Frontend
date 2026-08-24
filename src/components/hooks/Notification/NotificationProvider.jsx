import { useCallback, useMemo, useState } from "react";

import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

import NotificationsContext from "./NotificationsContext";

export default function NotificationsProvider({ children }) {
  const [notification, setNotification] = useState(null);

  const show = useCallback((message, options = {}) => {
    setNotification({
      message,
      severity: options.severity ?? "info",
      autoHideDuration: options.autoHideDuration ?? 3000,
    });
  }, []);

  const close = useCallback(() => {
    setNotification(null);
  }, []);

  const success = useCallback(
    (message, options = {}) => {
      show(message, {
        ...options,
        severity: "success",
      });
    },
    [show],
  );

  const error = useCallback(
    (message, options = {}) => {
      show(message, {
        ...options,
        severity: "error",
      });
    },
    [show],
  );

  const warning = useCallback(
    (message, options = {}) => {
      show(message, {
        ...options,
        severity: "warning",
      });
    },
    [show],
  );

  const info = useCallback(
    (message, options = {}) => {
      show(message, {
        ...options,
        severity: "info",
      });
    },
    [show],
  );

  const value = useMemo(
    () => ({
      show,
      success,
      error,
      warning,
      info,
      close,
    }),
    [show, success, error, warning, info, close],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}

      <Snackbar
        open={!!notification}
        autoHideDuration={notification?.autoHideDuration}
        onClose={close}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={notification?.severity}
          onClose={close}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {notification?.message}
        </Alert>
      </Snackbar>
    </NotificationsContext.Provider>
  );
}
