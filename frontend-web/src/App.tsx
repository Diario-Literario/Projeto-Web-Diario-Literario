import { BrowserRouter, Route, Routes } from "react-router-dom";
import LivroFormPage from "./LivroFormPage";
import LivrosPage from "./LivrosPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LivrosPage />} />
        <Route path="/livros/novo" element={<LivroFormPage />} />
      </Routes>
    </BrowserRouter>
  );
}