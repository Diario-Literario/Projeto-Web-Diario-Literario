import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./Layout";
import LivroDetalhePage from "./LivroDetalhePage";
import LivroFormPage from "./LivroFormPage";
import LivrosPage from "./LivrosPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Tudo que está dentro de Layout ganha a barra lateral */}
        <Route element={<Layout />}>
          <Route path="/" element={<LivrosPage />} />
          <Route path="/livros/novo" element={<LivroFormPage />} />
          <Route path="/livros/:id" element={<LivroDetalhePage />} />
          <Route path="/livros/:id/editar" element={<LivroFormPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}