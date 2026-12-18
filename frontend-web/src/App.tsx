import { BrowserRouter, Route, Routes } from "react-router-dom";
import EstantePage from "./EstantePage";
import HomePage from "./HomePage";
import Layout from "./Layout";
import LivroDetalhePage from "./LivroDetalhePage";
import LivroFormPage from "./LivroFormPage";
import LivrosPage from "./LivrosPage";
import MetasPage from "./MetasPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Tudo que está dentro de Layout ganha a barra lateral */}
        <Route element={<Layout />}>
          <Route path="/" element={<LivrosPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/estante" element={<EstantePage />} />
          <Route path="/metas" element={<MetasPage />} />
          <Route path="/livros/novo" element={<LivroFormPage />} />
          <Route path="/livros/:id" element={<LivroDetalhePage />} />
          <Route path="/livros/:id/editar" element={<LivroFormPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}