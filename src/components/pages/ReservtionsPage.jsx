import React from "react";
import ReservationsList from "../ReservationsComponents/reservationsTable";
import { Container, Stack, Box, Typography, Button } from "@mui/material";

export const ReservationsPage = () => {
  return (
    <Container maxWidth="xl">
      <ReservationsList />
    </Container>
  );
};
