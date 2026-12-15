import { BrowserRouter, Route, Routes } from "react-router-dom";
import LivroDetalhePage from "./LivroDetalhePage";
import LivroFormPage from "./LivroFormPage";
import LivrosPage from "./LivrosPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LivrosPage />} />
        <Route path="/livros/novo" element={<LivroFormPage />} />
        <Route path="/livros/:id" element={<LivroDetalhePage />} />
        <Route path="/livros/:id/editar" element={<LivroFormPage />} />
      </Routes>
    </BrowserRouter>
  );
}