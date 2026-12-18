import { BrowserRouter, Route, Routes } from "react-router-dom";
import CadastroPage from "./CadastroPage";
import EstantePage from "./EstantePage";
import HomePage from "./HomePage";
import Layout from "./Layout";
import LivroDetalhePage from "./LivroDetalhePage";
import LivroFormPage from "./LivroFormPage";
import LivrosPage from "./LivrosPage";
import LoginPage from "./LoginPage";
import MetasPage from "./MetasPage";
import RotaProtegida from "./RotaProtegida";
import PerfilPage from "./PerfilPage";
import GenerosPage from "./GenerosPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Telas públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />

        {/* Telas que exigem login */}
        <Route element={<RotaProtegida />}>
          {/* Tudo que está dentro de Layout ganha a barra lateral */}
          <Route element={<Layout />}>
            <Route path="/livros" element={<LivrosPage />} />
            <Route path="/" element={<HomePage />} />
            <Route path="/estante" element={<EstantePage />} />
            <Route path="/metas" element={<MetasPage />} />
            <Route path="/livros/novo" element={<LivroFormPage />} />
            <Route path="/livros/:id" element={<LivroDetalhePage />} />
            <Route path="/livros/:id/editar" element={<LivroFormPage />} />
            <Route path="/perfil" element={<PerfilPage />} />
            <Route path="/generos" element={<GenerosPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}