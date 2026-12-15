import { Link } from "react-router-dom";
import { API_URL } from "./api";
import type { Livro } from "./tipos";

interface Props {
  livro: Livro;
}

export default function LivroCartao({ livro }: Props) {
  // Capas enviadas por upload vêm como "/uploads/..."; as de link já vêm completas
  const capa = livro.capa_url
    ? livro.capa_url.startsWith("/")
      ? `${API_URL}${livro.capa_url}`
      : livro.capa_url
    : null;

  return (
    <li className="cartao">
      <Link to={`/livros/${livro.id}`} className="cartao-link">
        {capa ? <img src={capa} alt={`Capa de ${livro.titulo}`} /> : <div className="sem-capa">📖</div>}
        <div className="info">
          <p className="titulo">{livro.titulo}</p>
          <p className="autor">{livro.autor}</p>
          <span className="detalhes">
            {livro.total_paginas} páginas{livro.genero_nome && ` · ${livro.genero_nome}`}
          </span>
        </div>
      </Link>
    </li>
  );
}