import { Navigate, Outlet } from "react-router-dom";

// Quem não tem token vai para o login
export default function RotaProtegida() {
  return localStorage.getItem("token") ? <Outlet /> : <Navigate to="/login" replace />;
}