import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { authService } from "../../lib/auth";
import { Button, Box, Grid, Paper, Stack, Typography } from "@mui/material";
import useDialogs from "../hooks/useDialogs";
import useNotifications from "../hooks/Notification/useNotification";
export default function ReservationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(false);
  const dialogs = useDialogs();
  const notifications = useNotifications();

  useEffect(() => {
    loadReservation();
  }, [id]);

  async function loadReservation() {
    try {
      setLoading(true);

      const response = await authService.authenticatedFetch(
        `https://localhost:7204/api/v1/VisitasGuiadas/${id}`,
      );

      const data = await response.json();

      setReservation(data);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div>Cargando...</div>;
  }
  if (!reservation) {
    return <div>No se encontró la reserva</div>;
  }
  async function handleCancel() {
    const confirmed = await dialogs.confirm(
      "¿Está seguro que desea cancelar esta reserva?",
      {
        title: "Cancelar reserva",
        okText: "Sí",
        cancelText: "No",
        severity: "error",
      },
    );

    if (!confirmed) return;

    try {
      const response = await authService.authenticatedFetch(
        `https://localhost:7204/api/v1/VisitasGuiadas/${id}/cancel`,
        {
          method: "PUT",
        },
      );

      if (!response.ok) {
        throw new Error();
      }

      notifications.show("Reserva cancelada correctamente", {
        severity: "success",
      });

      navigate("/reservations");
    } catch {
      notifications.show("No se pudo cancelar la reserva", {
        severity: "error",
      });
    }
  }
  const fecha = new Date(reservation.fechaInicio).toLocaleDateString("es-AR");

  const inicio = new Date(reservation.fechaInicio).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const fin = new Date(reservation.fechaFin).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return (
    <Box sx={{ flexGrow: 1, width: "100%" }}>
      <Typography variant="h4" gutterBottom>
        Detalle de Reserva
      </Typography>
      <Grid container spacing={2} sx={{ width: "100%" }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">Institución</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.institucion}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">Email de la Institucion</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.emailInstitucion}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">
              Telefono de la Institucion
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.telefonoInstitucion}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">
              Nivel educativo del grupo
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.nivelCurso}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">Año/Grado del grupo</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.anioCurso}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">
              Persona con discapacidad o diversidad funcional
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.descripcionDiscapacidad}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">
              Relacion de la visita con proyecto Institucional o materia
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.motivoVisita}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">Observaciones</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.observaciones}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">Cantidad de Estudiantes</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.cantidadPersonas}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">Estado de Confirmación</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {reservation.estadoConfirmacion}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="overline">Temáticas</Typography>

            <Stack spacing={1} sx={{ mt: 1 }}>
              {reservation.tematicasDto?.map((tematica) => (
                <Typography key={tematica.id}>• {tematica.nombre}</Typography>
              ))}
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">Fecha</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {fecha}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ px: 2, py: 1 }}>
            <Typography variant="overline">Horario</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {inicio} - {fin}
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
        <Button variant="contained" onClick={() => navigate("/reservations")}>
          Volver
        </Button>

        {reservation.estadoConfirmacion !== "Cancelada" && (
          <>
            <Button
              variant="outlined"
              onClick={() => navigate(`/reservations/${id}/reprogram`)}
            >
              Reprogramar
            </Button>

            <Button color="error" variant="contained" onClick={handleCancel}>
              Cancelar reserva
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
}
