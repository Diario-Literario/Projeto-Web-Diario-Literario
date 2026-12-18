import { BrowserRouter, Route, Routes } from "react-router-dom";
import CadastroPage from "./CadastroPage";
import Layout from "./Layout";
import LivroDetalhePage from "./LivroDetalhePage";
import LivroFormPage from "./LivroFormPage";
import LivrosPage from "./LivrosPage";
import LoginPage from "./LoginPage";
import RotaProtegida from "./RotaProtegida";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Telas públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />

        {/* Telas que exigem login */}
        <Route element={<RotaProtegida />}>
          <Route element={<Layout />}>
            <Route path="/" element={<LivrosPage />} />
            <Route path="/livros/novo" element={<LivroFormPage />} />
            <Route path="/livros/:id" element={<LivroDetalhePage />} />
            <Route path="/livros/:id/editar" element={<LivroFormPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}