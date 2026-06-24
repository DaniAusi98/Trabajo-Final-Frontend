import React from "react";
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
} from "@mui/material";

import { Formulario } from "../guidedtour-components/form-prueba-rhf";

export const FormVisitPage = () => {
  return (
    <Container maxWidth="lg">
      <Typography
        variant="h2"
        sx={{
          fontWeight: "bold",
          mb: 3,
          mt: 4,
        }}
      >
        Visitas
      </Typography>

      <Typography
        sx={{
          fontSize: "18px",
          mb: 6,
        }}
      >
        Para visitar la exhibición permanente y la sala de muestras temporales,
        seleccioná el tipo de recorrido que deseás realizar. Podés visitar el
        museo de forma autónoma o solicitar una visita grupal guiada, destinada
        a instituciones educativas y otros grupos.
      </Typography>
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            sx={{
              borderRadius: 0,
            }}
          >
            <CardMedia
              component="img"
              height="250"
              image="/visitas-guiadas-img.jpg"
              alt="Visitas guiadas"
            />

            <CardContent>
              <Typography variant="h4" fontWeight="bold" mb={2}>
                Visitas Guiadas
              </Typography>

              <Typography sx={{ mb: 3 }}>
                Recorridos acompañados por el Área Educación del museo.
              </Typography>

              <Button variant="contained" sx={{ borderRadius: 1 }}>
                Seleccionar
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            sx={{
              borderRadius: 0,
            }}
          >
            <CardMedia
              component="img"
              height="250"
              image="/visitas-individuales.webp"
              alt="Visitas autoguiadas"
            />

            <CardContent>
              <Typography variant="h4" fontWeight="bold" mb={2}>
                Visitas Autoguiadas
              </Typography>

              <Typography sx={{ mb: 3 }}>
                Recorridos libres para grupos sin acompañamiento educativo.
              </Typography>

              <Button variant="contained" sx={{ borderRadius: 1 }}>
                Seleccionar
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Formulario />
    </Container>
  );
};
