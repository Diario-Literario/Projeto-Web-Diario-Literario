import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import type { Meta } from "./tipos";

export default function MetasPage() {
  const anoAtual = new Date().getFullYear();

  const [metas, setMetas] = useState<Meta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const [anoNovo, setAnoNovo] = useState(String(anoAtual));
  const [metaNova, setMetaNova] = useState("12");
  const [criando, setCriando] = useState(false);

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [metaEditada, setMetaEditada] = useState("");
  const [ocupadoId, setOcupadoId] = useState<number | null>(null);

  async function carregarMetas() {
    const dados = await api<Meta[]>("/api/metas");
    setMetas(dados);
  }

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro("");

    api<Meta[]>("/api/metas")
      .then((dados) => {
        if (ativo) setMetas(dados);
      })
      .catch((e: Error) => {
        if (ativo) setErro(e.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  async function criarMeta() {
    setErro("");
    setAviso("");

    const ano = Number(anoNovo);
    const metaLivros = Number(metaNova);

    if (!Number.isInteger(ano) || ano < 2000 || ano > anoAtual + 1) {
      setErro(`Informe um ano inteiro entre 2000 e ${anoAtual + 1}.`);
      return;
    }

    if (!Number.isInteger(metaLivros) || metaLivros < 1) {
      setErro("A meta de livros deve ser um número inteiro maior que zero.");
      return;
    }

    setCriando(true);
    try {
      await api("/api/metas", {
        method: "POST",
        body: JSON.stringify({ ano, metaLivros }),
      });
      await carregarMetas();
      setAviso(`Meta de ${ano} criada com sucesso!`);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCriando(false);
    }
  }

  function iniciarEdicao(meta: Meta) {
    setErro("");
    setAviso("");
    setEditandoId(meta.id);
    setMetaEditada(String(meta.metaLivros));
  }

  async function salvarEdicao(meta: Meta) {
    setErro("");
    setAviso("");

    const metaLivros = Number(metaEditada);
    if (!Number.isInteger(metaLivros) || metaLivros < 1) {
      setErro("A meta de livros deve ser um número inteiro maior que zero.");
      return;
    }

    setOcupadoId(meta.id);
    try {
      await api(`/api/metas/${meta.id}`, {
        method: "PUT",
        body: JSON.stringify({ metaLivros }),
      });
      await carregarMetas();
      setEditandoId(null);
      setAviso(`Meta de ${meta.ano} atualizada!`);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setOcupadoId(null);
    }
  }

  async function removerMeta(meta: Meta) {
    if (!window.confirm(`Excluir a meta de leitura de ${meta.ano}?`)) return;

    setErro("");
    setAviso("");
    setOcupadoId(meta.id);
    try {
      await api<void>(`/api/metas/${meta.id}`, { method: "DELETE" });
      await carregarMetas();
      if (editandoId === meta.id) setEditandoId(null);
      setAviso(`Meta de ${meta.ano} removida.`);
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
          <h1>Metas anuais</h1>
          <p className="subtitulo">Defina quantos livros quer concluir e acompanhe seu ritmo</p>
        </div>
        <Link to="/estante" className="botao-suave">Ir para estante</Link>
      </header>

      <section className="painel meta-nova">
        <h2>Nova meta anual</h2>
        <form
          className="meta-nova-form"
          onSubmit={(e) => {
            e.preventDefault();
            void criarMeta();
          }}
        >
          <label>
            Ano
            <input
              type="number"
              className="campo"
              min={2000}
              max={anoAtual + 1}
              step={1}
              value={anoNovo}
              onChange={(e) => setAnoNovo(e.target.value)}
            />
          </label>

          <label>
            Quantidade de livros
            <input
              type="number"
              className="campo"
              min={1}
              step={1}
              value={metaNova}
              onChange={(e) => setMetaNova(e.target.value)}
            />
          </label>

          <button type="submit" className="botao" disabled={criando}>
            {criando ? "Criando..." : "Criar meta"}
          </button>
        </form>
      </section>

      {aviso && <p className="aviso">{aviso}</p>}
      {erro && <p className="erro">{erro}</p>}

      {carregando && <p>Carregando metas...</p>}

      {!carregando && metas.length === 0 && (
        <div className="painel">
          <p className="texto-suave">
            Você ainda não definiu nenhuma meta anual. Crie a primeira acima!
          </p>
        </div>
      )}

      <ul className="metas-lista">
        {metas.map((meta) => {
          const editando = editandoId === meta.id;
          const ocupado = ocupadoId === meta.id;

          return (
            <li key={meta.id} className="painel meta-cartao">
              <div className="estante-topo">
                <h2>Meta de {meta.ano}</h2>
                <span className={`selo ${meta.concluida ? "selo-destaque" : ""}`}>
                  {meta.concluida ? "Concluída" : "Em andamento"}
                </span>
              </div>

              <div className="progresso-linha">
                <span>
                  <strong>{meta.livrosLidos}</strong> de {meta.metaLivros} livros lidos
                </span>
                <strong>{meta.porcentagem}%</strong>
              </div>

              <div
                className="barra-progresso"
                role="progressbar"
                aria-valuenow={meta.porcentagem}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="barra-progresso-preenchimento"
                  style={{ width: `${meta.porcentagem}%` }}
                />
              </div>

              <p className="detalhes">
                {meta.concluida
                  ? "Parabéns! Você atingiu sua meta deste ano."
                  : meta.faltam === 1
                    ? "Falta 1 livro para concluir a meta."
                    : `Faltam ${meta.faltam} livros para concluir a meta.`}
              </p>

              {editando ? (
                <form
                  className="acoes meta-editar-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void salvarEdicao(meta);
                  }}
                >
                  <input
                    type="number"
                    className="campo progresso-input"
                    min={1}
                    step={1}
                    value={metaEditada}
                    onChange={(e) => setMetaEditada(e.target.value)}
                    aria-label={`Nova meta de livros para ${meta.ano}`}
                  />
                  <button type="submit" className="botao" disabled={ocupado}>
                    {ocupado ? "Salvando..." : "Salvar"}
                  </button>
                  <button
                    type="button"
                    className="botao-suave"
                    disabled={ocupado}
                    onClick={() => setEditandoId(null)}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <div className="acoes">
                  <button
                    type="button"
                    className="botao-suave"
                    disabled={ocupado}
                    onClick={() => iniciarEdicao(meta)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="botao-suave"
                    disabled={ocupado}
                    onClick={() => void removerMeta(meta)}
                  >
                    {ocupado ? "Excluindo..." : "Excluir"}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
