import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "./api";
import type { Genero } from "./tipos";

export default function LivroFormPage() {
  const navigate = useNavigate();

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

    setEnviando(true);
    try {
      await api("/api/livros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: titulo.trim(),
          autor: autor.trim(),
          totalPaginas,
          generoId: generoId === "" ? null : Number(generoId),
          capaUrl: capaUrl.trim() === "" ? null : capaUrl.trim(),
        }),
      });
      navigate("/", { state: { aviso: "Livro cadastrado com sucesso!" } });
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="pagina">
      <h1>Cadastrar livro</h1>
      <p className="subtitulo">Adicione um novo título ao catálogo</p>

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

        <label>
          Link da capa (opcional)
          <input
            className="campo"
            placeholder="https://..."
            value={capaUrl}
            onChange={(e) => setCapaUrl(e.target.value)}
          />
        </label>

        {erro && <p className="erro">{erro}</p>}

        <div className="acoes">
          <button className="botao" type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Salvar livro"}
          </button>
          <Link to="/" className="botao-suave">
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  );
}