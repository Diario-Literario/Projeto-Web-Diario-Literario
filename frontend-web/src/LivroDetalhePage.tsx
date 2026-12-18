import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { API_URL, api } from "./api";
import EnviarCapa from "./EnviarCapa";
import ResenhaLivro from "./ResenhaLivro";
import type { Livro } from "./tipos";

export default function LivroDetalhePage() {
  const { id } = useParams(); // o número que vem no endereço: /livros/7
  const navigate = useNavigate();
  const aviso = (useLocation().state as { aviso?: string } | null)?.aviso;

  const [livro, setLivro] = useState<Livro | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api<Livro>(`/api/livros/${id}`)
      .then(setLivro)
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [id]);

  async function excluir() {
    if (!window.confirm("Tem certeza que deseja excluir este livro?")) return;
    try {
      await api(`/api/livros/${id}`, { method: "DELETE" });
      navigate("/livros", { state: { aviso: "Livro excluído com sucesso!" } });
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  if (carregando) return <main className="pagina"><p>Carregando livro...</p></main>;

  if (!livro) {
    return (
      <main className="pagina">
        <p className="erro">{erro || "Livro não encontrado."}</p>
        <Link to="/livros" className="botao-suave">Voltar ao catálogo</Link>
      </main>
    );
  }

  const capa = livro.capa_url
    ? livro.capa_url.startsWith("/")
      ? `${API_URL}${livro.capa_url}`
      : livro.capa_url
    : null;

  return (
    <main className="pagina">
      <Link to="/livros" className="botao-suave">← Voltar</Link>

      {aviso && <p className="aviso" style={{ marginTop: 16 }}>{aviso}</p>}

      <div className="detalhe">
        {capa ? <img src={capa} alt={`Capa de ${livro.titulo}`} /> : <div className="sem-capa">📖</div>}

        <div>
          <h1>{livro.titulo}</h1>
          <p className="subtitulo">{livro.autor}</p>
          <p>{livro.total_paginas} páginas</p>
          <p>Gênero: {livro.genero_nome ?? "Sem gênero"}</p>

          {erro && <p className="erro">{erro}</p>}

          <div className="acoes">
            <Link to={`/livros/${livro.id}/editar`} className="botao">Editar</Link>
            <button className="botao-suave" onClick={excluir}>Excluir</button>
          </div>

          <EnviarCapa
            livroId={livro.id}
            aoEnviar={(capaUrl) => setLivro({ ...livro, capa_url: capaUrl })}
          />
        </div>
      </div>

      <ResenhaLivro livroId={livro.id} totalPaginas={livro.total_paginas} />
    </main>
  );
}