import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Home } from "../pages/Home";
import { VisitUsPage } from "../pages/visit-us-page";
import { Header } from "../layout/header";
import { Nav } from "../layout/Nav";
import { Footer } from "../layout/footer";
import { FormVisitPage } from "../pages/form-visit-page";
import { SignUpPage } from "../pages/SignUpPage";
import { SignInPage } from "../pages/SignInPage";
import ProtectedRoute from "./ProtectedRoute";
import { ReservationsPage } from "../pages/ReservtionsPage";
import ReservationDetails from "../ReservationsComponents/reservationDetails";
import ReprogramPage from "../pages/ReprogramPage";

export const Rutas = () => {
  return (
    <BrowserRouter>
      <Header />
      <section className="content" id="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/visitanos" element={<VisitUsPage />} />
          <Route path="/formulariovisitas" element={<FormVisitPage />} />
          <Route path="/signUp" element={<SignUpPage />} />
          <Route path="/signIn" element={<SignInPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/reservations/:id" element={<ReservationDetails />} />
          <Route
            path="/reservations/:id/reprogram"
            element={<ReprogramPage />}
          />
          <Route element={<ProtectedRoute />}></Route>
        </Routes>
      </section>
      <Footer />
    </BrowserRouter>
  );
};
