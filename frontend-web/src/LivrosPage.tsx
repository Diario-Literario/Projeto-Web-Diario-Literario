import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "./api";
import LivroCartao from "./LivroCartao";
import type { Livro } from "./tipos";

export default function LivrosPage() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const aviso = (useLocation().state as { aviso?: string } | null)?.aviso;

  // Roda quando a tela abre e toda vez que o texto da busca muda
  useEffect(() => {
    let ativo = true; // evita mostrar uma resposta antiga se chegar atrasada
    setCarregando(true);
    setErro("");

    api<Livro[]>(`/api/livros?busca=${encodeURIComponent(busca)}`)
      .then((dados) => ativo && setLivros(dados))
      .catch((e: Error) => ativo && setErro(e.message))
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, [busca]);

  return (
    <main className="pagina">
      <header className="hero">
        <div className="hero-texto">
          <p className="hero-oi">Olá, leitora!</p>
          <h1>Catálogo de livros</h1>
          <p className="subtitulo">Cada página abre um novo mundo</p>

          <div className="hero-busca">
            <input
              className="campo"
              placeholder="Buscar por título ou autor"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <Link to="/livros/novo" className="botao">+ Cadastrar livro</Link>
          </div>
        </div>
      </header>

      {aviso && <p className="aviso">{aviso}</p>}

      {carregando && <p>Carregando livros...</p>}
      {erro && <p className="erro">{erro}</p>}
      {!carregando && !erro && livros.length === 0 && <p>Nenhum livro encontrado.</p>}

      <ul className="grade">
        {livros.map((livro) => (
          <LivroCartao key={livro.id} livro={livro} />
        ))}
      </ul>
    </main>
  );
}