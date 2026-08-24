import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import dayjs from "dayjs";
import { useEffect, useRef } from "react";

import { useAuth } from "../../auth/auth-ctx";
import { authService } from "../../lib/auth";
import useNotifications from "../hooks/Notification/useNotification";
import { API_URL } from "../../services/api";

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

import AvailableCalendar from "./InteractiveCalendar";
import TematicasSelector from "./TematicasSelector";

export const FormularioVisitasGuiadas = () => {
  const schema = z
    .object({
      institucionNombre: z.string().min(3, "Mínimo 3 caracteres"),

      institucionTelefono: z
        .string()
        .min(10, "Mínimo 10 caracteres")
        .max(15, "Máximo 15 caracteres"),

      institucionEmail: z.email("Formato inválido"),

      provincia: z.string().min(1, "Seleccione una provincia"),
      departamento: z.string().min(1, "Seleccione un departamento"),
      localidad: z.string().min(1, "Seleccione una localidad"),

      esEducativa: z.boolean(),

      nivelEducativo: z
        .string()
        .optional()
        .transform((val) =>
          val === "" || val === undefined ? undefined : Number(val),
        ),

      anioGrado: z.coerce.number().optional(),

      cantidadPersonas: z.coerce
        .number()
        .positive("La cantidad debe ser mayor a 0")
        .int("La cantidad debe ser un número entero")
        .min(10, "Debe ser mayor a 10")
        .max(50, "Debe ser menor o igual a 50"),

      diversidadFuncionalDescripcion: z.string().optional(),
      motivoRelacionVisita: z.string().optional(),
      observaciones: z.string().optional(),

      preferredStartDateTime: z.string().min(1, "Seleccione un horario"),
      preferredEndDateTime: z.string().min(1, "Seleccione un horario"),

      tematicasIds: z
        .array(z.string())
        .min(1, "Seleccione al menos una temática"),
    })
    .check((ctx) => {
      const data = ctx.value;

      if (data.esEducativa) {
        if (data.nivelEducativo === undefined) {
          ctx.issues.push({
            code: "custom",
            path: ["nivelEducativo"],
            message: "Seleccione un nivel educativo",
          });
        }

        if (!data.anioGrado) {
          ctx.issues.push({
            code: "custom",
            path: ["anioGrado"],
            message: "Seleccione un año",
          });
        }
      }
    });

  const { user } = useAuth();
  const notifications = useNotifications();

  const calendarRef = useRef(null);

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

  const [provincias, setProvincias] = React.useState([]);
  const [departamentos, setDepartamentos] = React.useState([]);
  const [localidades, setLocalidades] = React.useState([]);

  const provinciaSeleccionada = watch("provincia");
  const departamentoSeleccionado = watch("departamento");

  const esEducativa = watch("esEducativa");

  const selectedStart = watch("preferredStartDateTime");
  const selectedEnd = watch("preferredEndDateTime");

  const cargarProvincias = async () => {
    try {
      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Ubicacion/provincias`,
      );

      if (!response.ok) {
        throw new Error("Error al cargar provincias");
      }

      const result = await response.json();

      setProvincias(result.data.items);
    } catch (error) {
      console.error(error);
      notifications.error("No fue posible cargar las provincias.");
    }
  };

  useEffect(() => {
    cargarProvincias();
  }, []);

  const cargarDepartamentos = async (provinciaId) => {
    try {
      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Ubicacion/provincia/${provinciaId}/departamentos`,
      );

      if (!response.ok) {
        throw new Error("Error al cargar departamentos");
      }

      const result = await response.json();

      setDepartamentos(result.data.items);
    } catch (error) {
      console.error(error);
      notifications.error("No fue posible cargar los departamentos.");
    }
  };

  const cargarLocalidades = async (departamentoId) => {
    try {
      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Ubicacion/departamento/${departamentoId}/localidades`,
      );

      if (!response.ok) {
        throw new Error("Error al cargar localidades");
      }

      const result = await response.json();

      setLocalidades(result.data.items);
    } catch (error) {
      console.error(error);
      notifications.error("No fue posible cargar las localidades.");
    }
  };

  useEffect(() => {
    if (!provinciaSeleccionada) {
      setDepartamentos([]);
      setLocalidades([]);
      return;
    }

    setValue("departamento", "");
    setValue("localidad", "");

    setLocalidades([]);

    cargarDepartamentos(provinciaSeleccionada);
  }, [provinciaSeleccionada]);

  useEffect(() => {
    if (!departamentoSeleccionado) {
      setLocalidades([]);
      return;
    }

    setValue("localidad", "");

    cargarLocalidades(departamentoSeleccionado);
  }, [departamentoSeleccionado]);

  const onSubmit = async (data) => {
    if (!user) {
      return;
    }

    const payload = {
      UsuarioVisitanteId: user.id,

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
        `${API_URL}/api/v1/VisitasGuiadas`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        throw new Error("Error al crear la visita");
      }

      await response.json();

      // IMPORTANTE:
      // Primero actualizamos la disponibilidad del calendario.
      await calendarRef.current?.refreshAvailability();

      notifications.success(
        "La reserva fue creada correctamente. Revise su correo electrónico para confirmarla.",
      );

      reset();

      setDepartamentos([]);
      setLocalidades([]);
    } catch (error) {
      console.error(error);
      notifications.error("Error al crear la visita.");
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
      <Typography variant="h4" sx={{ textAlign: "center", width: "100%" }}>
        Formulario de Reserva de Visita Guiada
      </Typography>

      <Typography
        variant="subtitle1"
        sx={{ textAlign: "center", width: "100%" }}
      >
        Complete el formulario para solicitar una visita guiada
      </Typography>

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

              {provincias.map((provincia) => (
                <MenuItem key={provincia.id} value={String(provincia.id)}>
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

              {departamentos.map((departamento) => (
                <MenuItem key={departamento.id} value={String(departamento.id)}>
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

              {localidades.map((localidad) => (
                <MenuItem key={localidad.id} value={String(localidad.id)}>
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
            <InputLabel id="nivel-educativo-label">Nivel educativo</InputLabel>

            <Select
              {...field}
              label="Nivel educativo"
              disabled={!esEducativa}
              value={field.value ?? ""}
            >
              <MenuItem value="">
                <em>Seleccione</em>
              </MenuItem>

              <MenuItem value="0">Nivel Inicial</MenuItem>

              <MenuItem value="1">Nivel Primario</MenuItem>

              <MenuItem value="2">Nivel Secundario</MenuItem>

              <MenuItem value="3">Nivel Superior No Universitario</MenuItem>

              <MenuItem value="4">Nivel Superior Universitario</MenuItem>

              <MenuItem value="5">Otro</MenuItem>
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
          ¿Existen personas con diversidad funcional en el grupo?
          <br />
          En caso afirmativo, describa brevemente.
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
        <FormLabel sx={{ mb: 1 }}>
          ¿La visita se encuentra vinculada a un proyecto aulico?
          <br />
          Describa brevemente
        </FormLabel>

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
        ref={calendarRef}
        selectedStart={selectedStart}
        onTimeSelect={(inicio, fin) => {
          setValue("preferredStartDateTime", inicio || "", {
            shouldValidate: true,
          });

          setValue("preferredEndDateTime", fin || "", {
            shouldValidate: true,
          });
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
