import { useEffect, useState, type FormEvent } from "react";
import { api } from "./api";
import type { Genero } from "./tipos";

export default function GenerosPage() {
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const [nomeNovo, setNomeNovo] = useState("");
  const [criando, setCriando] = useState(false);

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nomeEditado, setNomeEditado] = useState("");
  const [ocupadoId, setOcupadoId] = useState<number | null>(null);

  async function carregar() {
    const dados = await api<Genero[]>("/api/generos");
    setGeneros(dados);
  }

  useEffect(() => {
    carregar()
      .catch((e) => setErro((e as Error).message))
      .finally(() => setCarregando(false));
  }, []);

  async function criar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    setAviso("");
    if (!nomeNovo.trim()) return setErro("Digite o nome do gênero.");
    setCriando(true);
    try {
      await api("/api/generos", {
        method: "POST",
        body: JSON.stringify({ nome: nomeNovo.trim() }),
      });
      await carregar();
      setAviso(`Gênero "${nomeNovo.trim()}" criado!`);
      setNomeNovo("");
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCriando(false);
    }
  }

  function iniciarEdicao(genero: Genero) {
    setErro("");
    setAviso("");
    setEditandoId(genero.id);
    setNomeEditado(genero.nome);
  }

  async function salvarEdicao(evento: FormEvent, genero: Genero) {
    evento.preventDefault();
    setErro("");
    setAviso("");
    if (!nomeEditado.trim()) return setErro("O nome não pode ficar vazio.");
    setOcupadoId(genero.id);
    try {
      await api(`/api/generos/${genero.id}`, {
        method: "PUT",
        body: JSON.stringify({ nome: nomeEditado.trim() }),
      });
      await carregar();
      setEditandoId(null);
      setAviso("Gênero atualizado!");
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setOcupadoId(null);
    }
  }

  async function excluir(genero: Genero) {
    if (!window.confirm(`Excluir o gênero "${genero.nome}"?`)) return;
    setErro("");
    setAviso("");
    setOcupadoId(genero.id);
    try {
      await api<void>(`/api/generos/${genero.id}`, { method: "DELETE" });
      await carregar();
      if (editandoId === genero.id) setEditandoId(null);
      setAviso(`Gênero "${genero.nome}" removido.`);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setOcupadoId(null);
    }
  }

  return (
    <main className="pagina">
      <header className="topo">
        <div>
          <h1>Gêneros</h1>
          <p className="subtitulo">Organize os livros do catálogo por gênero</p>
        </div>
      </header>

      <section className="painel">
        <h2>Novo gênero</h2>
        <form className="generos-form" onSubmit={criar}>
          <input
            className="campo"
            placeholder="Ex.: Fantasia"
            maxLength={80}
            value={nomeNovo}
            onChange={(e) => setNomeNovo(e.target.value)}
            aria-label="Nome do novo gênero"
          />
          <button type="submit" className="botao" disabled={criando}>
            {criando ? "Criando..." : "Criar gênero"}
          </button>
        </form>
      </section>

      {aviso && <p className="aviso">{aviso}</p>}
      {erro && <p className="erro">{erro}</p>}

      {carregando && <p>Carregando gêneros...</p>}

      {!carregando && generos.length === 0 && (
        <div className="painel">
          <p className="texto-suave">Nenhum gênero cadastrado ainda. Crie o primeiro acima!</p>
        </div>
      )}

      <ul className="generos-lista">
        {generos.map((genero) => {
          const editando = editandoId === genero.id;
          const ocupado = ocupadoId === genero.id;

          return (
            <li key={genero.id} className="painel generos-item">
              {editando ? (
                <form className="generos-form" onSubmit={(e) => salvarEdicao(e, genero)}>
                  <input
                    className="campo"
                    maxLength={80}
                    value={nomeEditado}
                    onChange={(e) => setNomeEditado(e.target.value)}
                    aria-label={`Novo nome para ${genero.nome}`}
                  />
                  <button type="submit" className="botao" disabled={ocupado}>
                    {ocupado ? "Salvando..." : "Salvar"}
                  </button>
                  <button type="button" className="botao-suave" disabled={ocupado}
                    onClick={() => setEditandoId(null)}>
                    Cancelar
                  </button>
                </form>
              ) : (
                <>
                  <h2>{genero.nome}</h2>
                  <div className="acoes">
                    <button type="button" className="botao-suave" disabled={ocupado}
                      onClick={() => iniciarEdicao(genero)}>
                      Editar
                    </button>
                    <button type="button" className="botao-suave" disabled={ocupado}
                      onClick={() => excluir(genero)}>
                      {ocupado ? "Excluindo..." : "Excluir"}
                    </button>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}