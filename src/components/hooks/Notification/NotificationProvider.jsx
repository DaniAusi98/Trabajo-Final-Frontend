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

  const value = useMemo(
    () => ({
      show,
      close,
    }),
    [show, close],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}

      <Snackbar
        open={!!notification}
        autoHideDuration={notification?.autoHideDuration}
        onClose={close}
      >
        <Alert
          severity={notification?.severity}
          onClose={close}
          sx={{ width: "100%" }}
        >
          {notification?.message}
        </Alert>
      </Snackbar>
    </NotificationsContext.Provider>
  );
}
