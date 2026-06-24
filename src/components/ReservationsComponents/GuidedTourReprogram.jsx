import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import dayjs from "dayjs";
import { useEffect } from "react";
import { useAuth } from "../../auth/auth-ctx";
import { authService } from "../../lib/auth";
import useNotifications from "../hooks/Notification/useNotification";
import useDialogs from "../hooks/useDialogs";
import {
  Box,
  Button,
  TextField,
  Typography,
  InputLabel,
  MenuItem,
  FormHelperText,
  FormControl,
  Select,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
} from "@mui/material";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import provincesJson from "../../assets/data/provinces-arg.json";
import departamentosJson from "../../assets/data/departament-arg.json";
import localidadesJson from "../../assets/data/localities-arg.json";
import AvailableCalendar from "../guidedtour-components/interactive-calendar";
import TematicasSelector from "../guidedtour-components/TematicasSelector";
export const ReprogramGuidedTour = () => {
  const schema = z
    .object({
      // Validación para Contact la institución
      institucionNombre: z.string().min(3, "Mínimo 3 caracteres"),
      institucionTelefono: z
        .string()
        .min(10, "Mínimo 10 caracteres")
        .max(15, "Máximo 15 caracteres"),
      institucionEmail: z
        .string()
        .min(1, "El email es obligatorio")
        .email("Formato inválido"),

      //validacion para la provincia
      provincia: z.string().min(1, "Seleccione una provincia"),
      departamento: z.string().min(1, "Seleccione un departamento"),
      localidad: z.string().min(1, "Seleccione una localidad"),
      esEducativa: z.boolean(),

      nivelEducativo: z.coerce.number().optional(),

      anioGrado: z.coerce.number().optional(),
      cantidadPersonas: z.coerce
        .number({
          required_error: "Ingrese la cantidad de personas",
        })
        .positive("La edad debe ser mayor a 0")
        .int("La edad debe ser un número entero")
        .min(1, "Debe ser mayor a 0"),

      diversidadFuncionalDescripcion: z.string().optional(),

      motivoRelacionVisita: z.string().optional(),

      observaciones: z.string().optional(),
      preferredStartDateTime: z.string().min(1, "Seleccione un horario"),

      preferredEndDateTime: z.string().min(1, "Seleccione un horario"),
      tematicasIds: z
        .array(z.number())
        .min(1, "Seleccione al menos una temática"),
    })
    .superRefine((data, ctx) => {
      if (data.esEducativa) {
        if (!data.nivelEducativo) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["nivelEducativo"],
            message: "Seleccione un nivel educativo",
          });
        }

        if (!data.anioGrado) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["anioGrado"],
            message: "Seleccione un año",
          });
        }
      }
    });
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const notifications = useNotifications();
  const dialogs = useDialogs();
  const {
    register,
    control,
    setValue,
    watch,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),

    defaultValues: {
      institucionNombre: "",
      institucionEmail: "",
      institucionTelefono: "",

      provincia: "",
      departamento: "",
      localidad: "",
      esEducativa: false,
      nivelEducativo: "",
      anioGrado: "",
      cantidadPersonas: "",
      diversidadFuncionalDescripcion: "",
      motivoRelacionVisita: "",
      observaciones: "",
      preferredStartDateTime: "",
      preferredEndDateTime: "",
      tematicasIds: [],
    },
  });

  const nivelMap = {
    Inicial: "0",
    Primario: "1",
    Secundario: "2",
    Superior: "3",
  };
  useEffect(() => {
    const loadReservation = async () => {
      const response = await authService.authenticatedFetch(
        `https://localhost:7204/api/v1/VisitasGuiadas/${id}`,
      );

      const reserva = await response.json();
      const esEducativaReserva =
        reserva.nivelCurso !== null && reserva.anioCurso !== null;
      reset({
        institucionNombre: reserva.institucion,
        institucionEmail: reserva.emailInstitucion,
        institucionTelefono: reserva.telefonoInstitucion,
        provincia: reserva.provinciaInstitucion,
        departamento: reserva.departamentoInstitucion,
        localidad: reserva.ciudadInstitucion,
        esEducativa: esEducativaReserva,
        nivelEducativo: esEducativaReserva ? nivelMap[reserva.nivelCurso] : "",
        anioGrado: reserva.anioCurso ?? "",

        cantidadPersonas: reserva.cantidadPersonas,

        diversidadFuncionalDescripcion: reserva.descripcionDiscapacidad,

        motivoRelacionVisita: reserva.motivoVisita,

        observaciones: reserva.observaciones,

        preferredStartDateTime: "",
        preferredEndDateTime: "",

        tematicasIds: reserva.tematicasDto.map((t) => t.id),
      });
    };

    loadReservation();
  }, [id, reset]);

  const provinciaSeleccionada = watch("provincia");

  const departamentosFiltrados = departamentosJson.departamentos.filter(
    (departamento) => departamento.provincia.id === provinciaSeleccionada,
  );
  const departamentoSeleccionado = watch("departamento");

  const localidadesFiltradas = localidadesJson.localidades.filter(
    (localidad) => localidad.departamento.id === departamentoSeleccionado,
  );
  const esEducativa = watch("esEducativa");
  const selectedStart = watch("preferredStartDateTime");
  const selectedEnd = watch("preferredEndDateTime");
  const onSubmit = async (data) => {
    const confirmed = await dialogs.confirm(
      `La visita será reprogramada para el ${dayjs(
        data.preferredStartDateTime,
      ).format("DD/MM/YYYY HH:mm")}. ¿Desea continuar?`,
      {
        title: "Confirmar reprogramación",
        okText: "Reprogramar",
        cancelText: "Cancelar",
        severity: "warning",
      },
    );

    if (!confirmed) return;

    if (!confirmed) return;
    if (!user) {
      return;
    }
    // payload final para backend
    const payload = {
      UsuarioVisitanteId: user.id,
      // nombreSolicitante: data.nombreSolicitante,
      //telefonoSolicitante: data.telefonoSolicitante,
      // emailSolicitante: data.emailSolicitante,

      Institucion: data.institucionNombre,
      TelefonoInstitucion: data.institucionTelefono,
      EmailInstitucion: data.institucionEmail,

      ProvinciaInstitucion: data.provincia,
      DepartamentoInstitucion: data.departamento,
      LocalidadInstitucion: data.localidad,

      Inicio: data.preferredStartDateTime,

      Fin: data.preferredEndDateTime,

      NivelEducativo: data.esEducativa ? Number(data.nivelEducativo) : null,

      AnioGrado: data.esEducativa ? data.anioGrado : null,
      DiversidadFuncionalDescripcion: data.diversidadFuncionalDescripcion,
      MotivoRelacionVisita: data.motivoRelacionVisita,
      Observaciones: data.observaciones,
      CantidadPersonas: data.cantidadPersonas,

      TematicasIds: data.tematicasIds,
    };

    console.log(payload);
    try {
      const response = await authService.authenticatedFetch(
        `https://localhost:7204/api/v1/VisitasGuiadas/${id}/reprogram`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        throw new Error("Error al reprogramar la visita");
      }

      notifications.show("La visita fue reprogramada exitosamente", {
        severity: "success",
      });

      navigate("/reservations");
    } catch (error) {
      notifications.show("No se pudo reprogramar la visita", {
        severity: "error",
      });

      console.error(error);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(
        (data) => {
          console.log("SUBMIT OK");
          console.log(data);
          onSubmit(data);
        },
        (errors) => {
          console.log("SUBMIT ERROR");
          console.log(errors);
        },
      )}
      sx={{
        maxWidth: 500,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 3,
        p: 4,
      }}
    >
      <Typography variant="h4">Reprogramar Visita Guiada</Typography>

      {/* Campos para Contact el solicitante ----------------------------------------------------------------------*/}
      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Nombre del solicitante</FormLabel>
        <TextField fullWidth value={user?.nombre ?? ""} disabled />
      </FormControl>
      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Apellido del solicitante</FormLabel>
        <TextField fullWidth value={user?.apellido ?? ""} disabled />
      </FormControl>
      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Email del solicitante</FormLabel>
        <TextField fullWidth value={user?.email ?? ""} disabled />
      </FormControl>

      {/*<TextField
        label="Teléfono"
        fullWidth
        error={!!errors.telefonoSolicitante}
        helperText={errors.telefonoSolicitante?.message}
        {...register("telefonoSolicitante")}
      />*/}

      {/* Campos para Contact la institución----------------------------------------------------------------- */}
      {/* Campos para Contact la institución----------------------------------------------------------------- */}
      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Nombre de la institución</FormLabel>
        <TextField
          fullWidth
          error={!!errors.institucionNombre}
          helperText={errors.institucionNombre?.message}
          {...register("institucionNombre")}
        />
      </FormControl>
      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Email de la institución</FormLabel>
        <TextField
          fullWidth
          error={!!errors.institucionEmail}
          helperText={errors.institucionEmail?.message}
          {...register("institucionEmail")}
        />
      </FormControl>
      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Teléfono de la institución</FormLabel>
        <TextField
          fullWidth
          error={!!errors.institucionTelefono}
          helperText={errors.institucionTelefono?.message}
          {...register("institucionTelefono")}
        />
      </FormControl>
      {/* Campo para seleccionar provincia -----------------------------------------------------------------------*/}
      <Controller
        name="provincia"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth error={!!errors.provincia}>
            <InputLabel>Provincia</InputLabel>

            <Select {...field} label="Provincia">
              <MenuItem value="">
                <em>Seleccione</em>
              </MenuItem>

              {provincesJson.provincias.map((provincia) => (
                <MenuItem key={provincia.id} value={provincia.id}>
                  {provincia.nombre}
                </MenuItem>
              ))}
            </Select>

            <FormHelperText>{errors.provincia?.message}</FormHelperText>
          </FormControl>
        )}
      />
      <Controller
        name="departamento"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth error={!!errors.departamento}>
            <InputLabel>Departamento</InputLabel>

            <Select
              {...field}
              label="Departamento"
              disabled={!provinciaSeleccionada}
            >
              <MenuItem value="">
                <em>Seleccione</em>
              </MenuItem>

              {departamentosFiltrados.map((departamento) => (
                <MenuItem key={departamento.id} value={departamento.id}>
                  {departamento.nombre}
                </MenuItem>
              ))}
            </Select>

            <FormHelperText>{errors.departamento?.message}</FormHelperText>
          </FormControl>
        )}
      />
      <Controller
        name="localidad"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth error={!!errors.localidad}>
            <InputLabel>Localidad</InputLabel>

            <Select
              {...field}
              label="Localidad"
              disabled={!departamentoSeleccionado}
            >
              <MenuItem value="">
                <em>Seleccione</em>
              </MenuItem>

              {localidadesFiltradas.map((localidad) => (
                <MenuItem key={localidad.id} value={localidad.id}>
                  {localidad.nombre}
                </MenuItem>
              ))}
            </Select>

            <FormHelperText>{errors.localidad?.message}</FormHelperText>
          </FormControl>
        )}
      />
      <Controller
        name="esEducativa"
        control={control}
        render={({ field }) => (
          <FormControl>
            <FormLabel>¿La institución es educativa?</FormLabel>

            <RadioGroup
              row
              value={field.value ? "true" : "false"}
              onChange={(e) => field.onChange(e.target.value === "true")}
            >
              <FormControlLabel value="true" control={<Radio />} label="Sí" />

              <FormControlLabel value="false" control={<Radio />} label="No" />
            </RadioGroup>
          </FormControl>
        )}
      />
      <Controller
        name="nivelEducativo"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth error={!!errors.nivelEducativo}>
            <InputLabel>Nivel educativo</InputLabel>

            <Select {...field} label="Nivel educativo" disabled={!esEducativa}>
              <MenuItem value="">
                <em>Seleccione</em>
              </MenuItem>

              <MenuItem value="0">Inicial</MenuItem>

              <MenuItem value="1">Primario</MenuItem>

              <MenuItem value="2">Secundario</MenuItem>

              <MenuItem value="3">Superior</MenuItem>
            </Select>

            <FormHelperText>{errors.nivelEducativo?.message}</FormHelperText>
          </FormControl>
        )}
      />
      <Controller
        name="anioGrado"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth error={!!errors.anioGrado}>
            <InputLabel>Año</InputLabel>

            <Select {...field} label="Año" disabled={!esEducativa}>
              <MenuItem value="">
                <em>Seleccione</em>
              </MenuItem>

              {[1, 2, 3, 4, 5, 6, 7, 8].map((anio) => (
                <MenuItem key={anio} value={anio}>
                  {anio}
                </MenuItem>
              ))}
            </Select>

            <FormHelperText>{errors.anioGrado?.message}</FormHelperText>
          </FormControl>
        )}
      />
      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Cantidad de personas</FormLabel>
        <TextField
          type="number"
          fullWidth
          error={!!errors.cantidadPersonas}
          helperText={errors.cantidadPersonas?.message}
          {...register("cantidadPersonas")}
        />
      </FormControl>

      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>
          Descripción de diversidad funcional
        </FormLabel>
        <TextField
          multiline
          rows={4}
          fullWidth
          error={!!errors.diversidadFuncionalDescripcion}
          helperText={errors.diversidadFuncionalDescripcion?.message}
          {...register("diversidadFuncionalDescripcion")}
        />
      </FormControl>

      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Motivo de la visita</FormLabel>
        <TextField
          multiline
          rows={4}
          fullWidth
          error={!!errors.motivoRelacionVisita}
          helperText={errors.motivoRelacionVisita?.message}
          {...register("motivoRelacionVisita")}
        />
      </FormControl>
      <FormControl fullWidth margin="normal">
        <FormLabel sx={{ mb: 1 }}>Observaciones</FormLabel>
        <TextField
          multiline
          rows={4}
          fullWidth
          error={!!errors.observaciones}
          helperText={errors.observaciones?.message}
          {...register("observaciones")}
        />
      </FormControl>
      <TematicasSelector name="tematicasIds" control={control} />
      <AvailableCalendar
        selectedStart={selectedStart}
        onTimeSelect={(inicio, fin) => {
          setValue("preferredStartDateTime", inicio || "", {
            shouldValidate: true,
          });

          setValue("preferredEndDateTime", fin || "", { shouldValidate: true });
        }}
      />

      {selectedStart && selectedEnd && (
        <Typography sx={{ mt: 2 }}>
          Seleccionado: {dayjs(selectedStart).format("DD/MM/YYYY HH:mm")}
          {" - "}
          {dayjs(selectedEnd).format("HH:mm")}
        </Typography>
      )}

      {errors.preferredStartDateTime && (
        <Typography color="error">
          {errors.preferredStartDateTime.message}
        </Typography>
      )}
      {errors.preferredEndDateTime && (
        <Typography color="error">
          {errors.preferredEndDateTime.message}
        </Typography>
      )}

      <Button type="submit" variant="contained">
        Enviar
      </Button>
    </Box>
  );
};
