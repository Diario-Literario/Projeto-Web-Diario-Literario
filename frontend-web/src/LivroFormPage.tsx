import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "./api";
import type { Genero, Livro } from "./tipos";

export default function LivroFormPage() {
  const navigate = useNavigate();
  const { id } = useParams(); // existe só quando a tela é /livros/7/editar
  const editando = Boolean(id);

  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [paginas, setPaginas] = useState("");
  const [generoId, setGeneroId] = useState("");
  const [capaUrl, setCapaUrl] = useState("");

  const [generos, setGeneros] = useState<Genero[]>([]);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Carrega os gêneros para preencher a lista de escolha
  useEffect(() => {
    api<Genero[]>("/api/generos")
      .then(setGeneros)
      .catch((e: Error) => setErro(e.message));
  }, []);

  // Na edição, busca o livro e preenche os campos
  useEffect(() => {
    if (!id) return;
    api<Livro>(`/api/livros/${id}`)
      .then((livro) => {
        setTitulo(livro.titulo);
        setAutor(livro.autor);
        setPaginas(String(livro.total_paginas));
        setGeneroId(livro.genero_id ? String(livro.genero_id) : "");
      })
      .catch((e: Error) => setErro(e.message));
  }, [id]);

  async function enviar(evento: FormEvent) {
    evento.preventDefault(); // impede a página de recarregar
    setErro("");

    // Conferências simples antes de chamar o backend
    if (titulo.trim() === "" || autor.trim() === "") {
      setErro("Preencha o título e o autor.");
      return;
    }
    const totalPaginas = Number(paginas);
    if (!Number.isInteger(totalPaginas) || totalPaginas <= 0) {
      setErro("O número de páginas deve ser um número inteiro maior que zero.");
      return;
    }

    const dados = {
      titulo: titulo.trim(),
      autor: autor.trim(),
      totalPaginas,
      generoId: generoId === "" ? null : Number(generoId),
    };

    setEnviando(true);
    try {
      if (editando) {
        await api(`/api/livros/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dados),
        });
        navigate(`/livros/${id}`, { state: { aviso: "Livro atualizado com sucesso!" } });
      } else {
        await api("/api/livros", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...dados, capaUrl: capaUrl.trim() === "" ? null : capaUrl.trim() }),
        });
        navigate("/livros", { state: { aviso: "Livro cadastrado com sucesso!" } });
      }
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="pagina">
      <h1>{editando ? "Editar livro" : "Cadastrar livro"}</h1>
      <p className="subtitulo">
        {editando ? "Atualize os dados do livro" : "Adicione um novo título ao catálogo"}
      </p>

      <form className="formulario" onSubmit={enviar} noValidate>
        <label>
          Título
          <input className="campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        </label>

        <label>
          Autor
          <input className="campo" value={autor} onChange={(e) => setAutor(e.target.value)} />
        </label>

        <label>
          Total de páginas
          <input
            className="campo"
            type="number"
            min="1"
            value={paginas}
            onChange={(e) => setPaginas(e.target.value)}
          />
        </label>

        <label>
          Gênero
          <select className="campo" value={generoId} onChange={(e) => setGeneroId(e.target.value)}>
            <option value="">Sem gênero</option>
            {generos.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nome}
              </option>
            ))}
          </select>
        </label>

        {!editando && (
          <label>
            Link da capa (opcional)
            <input
              className="campo"
              placeholder="https://..."
              value={capaUrl}
              onChange={(e) => setCapaUrl(e.target.value)}
            />
          </label>
        )}

        {erro && <p className="erro">{erro}</p>}

        <div className="acoes">
          <button className="botao" type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Salvar livro"}
          </button>
          <Link to={editando ? `/livros/${id}` : "/"} className="botao-suave">
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  );
}