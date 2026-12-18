import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import { OPCOES_STATUS, formatarData, resolverCapa, rotuloStatus } from "./estanteUtils";
import type { LeituraEstante, Livro, StatusLeitura } from "./tipos";

type FiltroStatus = "TODOS" | StatusLeitura;

export default function EstantePage() {
  const [leituras, setLeituras] = useState<LeituraEstante[]>([]);
  const [livros, setLivros] = useState<Livro[]>([]);
  const [filtro, setFiltro] = useState<FiltroStatus>("TODOS");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const [livroSelecionadoId, setLivroSelecionadoId] = useState("");
  const [statusNovo, setStatusNovo] = useState<StatusLeitura>("QUERO_LER");
  const [adicionando, setAdicionando] = useState(false);

  const [paginasRascunho, setPaginasRascunho] = useState<Record<number, string>>({});
  const [salvandoId, setSalvandoId] = useState<number | null>(null);
  const [removendoId, setRemovendoId] = useState<number | null>(null);

  async function carregarEstante() {
    const dados = await api<LeituraEstante[]>("/api/leituras");
    setLeituras(dados);
    const mapa: Record<number, string> = {};
    for (const item of dados) {
      mapa[item.id] = String(item.paginasLidas);
    }
    setPaginasRascunho(mapa);
  }

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro("");

    Promise.all([
      api<LeituraEstante[]>("/api/leituras"),
      api<Livro[]>("/api/livros"),
    ])
      .then(([dadosLeituras, dadosLivros]) => {
        if (!ativo) return;
        setLeituras(dadosLeituras);
        const mapa: Record<number, string> = {};
        for (const item of dadosLeituras) {
          mapa[item.id] = String(item.paginasLidas);
        }
        setPaginasRascunho(mapa);
        setLivros(dadosLivros);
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

  async function adicionarLivro() {
    setErro("");
    setAviso("");

    const livroId = Number(livroSelecionadoId);
    if (!livroId) {
      setErro("Escolha um livro do catálogo para adicionar à estante.");
      return;
    }

    setAdicionando(true);
    try {
      await api("/api/leituras", {
        method: "POST",
        body: JSON.stringify({ livroId, status: statusNovo }),
      });
      await carregarEstante();
      setLivroSelecionadoId("");
      setStatusNovo("QUERO_LER");
      setAviso("Livro adicionado à sua estante!");
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setAdicionando(false);
    }
  }

  async function salvarProgresso(leitura: LeituraEstante, valorFixo?: number) {
    setErro("");
    setAviso("");

    const texto = paginasRascunho[leitura.id] ?? "";
    if (valorFixo === undefined && texto.trim() === "") {
      setErro("Informe o número de páginas lidas.");
      return;
    }

    const paginasLidas = valorFixo !== undefined ? valorFixo : Number(texto);
    if (!Number.isInteger(paginasLidas) || paginasLidas < 0 || paginasLidas > leitura.totalPaginas) {
      setErro(`Informe um número inteiro entre 0 e ${leitura.totalPaginas}.`);
      return;
    }

    setSalvandoId(leitura.id);
    try {
      await api(`/api/leituras/${leitura.id}/progresso`, {
        method: "PATCH",
        body: JSON.stringify({ paginasLidas }),
      });
      await carregarEstante();
      if (paginasLidas === leitura.totalPaginas) {
        setAviso(`Leitura concluída! "${leitura.titulo}" foi movido para Lido.`);
      } else {
        setAviso(`Progresso de "${leitura.titulo}" atualizado!`);
      }
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvandoId(null);
    }
  }

  async function removerLeitura(leitura: LeituraEstante) {
    if (!window.confirm(`Remover "${leitura.titulo}" da sua estante?`)) return;

    setErro("");
    setAviso("");
    setRemovendoId(leitura.id);
    try {
      await api<void>(`/api/leituras/${leitura.id}`, { method: "DELETE" });
      await carregarEstante();
      setAviso(`"${leitura.titulo}" foi removido da estante.`);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setRemovendoId(null);
    }
  }

  const idsNaEstante = new Set(leituras.map((item) => item.livroId));
  const livrosDisponiveis = livros.filter((livro) => !idsNaEstante.has(livro.id));

  const filtradas = filtro === "TODOS"
    ? leituras
    : leituras.filter((item) => item.status === filtro);

  const contagem = (status: FiltroStatus) =>
    status === "TODOS"
      ? leituras.length
      : leituras.filter((item) => item.status === status).length;

  return (
    <main className="pagina">
      <header className="topo">
        <div>
          <h1>Minha estante</h1>
          <p className="subtitulo">Acompanhe suas leituras e o progresso página por página</p>
        </div>
        <Link to="/metas" className="botao-suave">Ver metas anuais</Link>
      </header>

      <section className="painel estante-adicionar">
        <h2>Adicionar livro à estante</h2>
        {livrosDisponiveis.length === 0 ? (
          <p className="texto-suave">
            {livros.length === 0
              ? "Nenhum livro cadastrado no catálogo ainda. "
              : "Todos os livros do catálogo já estão na sua estante. "}
            <Link to="/livros/novo">Cadastrar novo livro</Link>
          </p>
        ) : (
          <form
            className="estante-adicionar-form"
            onSubmit={(e) => {
              e.preventDefault();
              void adicionarLivro();
            }}
          >
            <label>
              Livro
              <select
                className="campo"
                value={livroSelecionadoId}
                onChange={(e) => setLivroSelecionadoId(e.target.value)}
              >
                <option value="">Selecione um livro...</option>
                {livrosDisponiveis.map((livro) => (
                  <option key={livro.id} value={livro.id}>
                    {livro.titulo} — {livro.autor} ({livro.total_paginas} pág.)
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status inicial
              <select
                className="campo"
                value={statusNovo}
                onChange={(e) => setStatusNovo(e.target.value as StatusLeitura)}
              >
                {OPCOES_STATUS.map((opcao) => (
                  <option key={opcao.valor} value={opcao.valor}>
                    {opcao.rotulo}
                  </option>
                ))}
              </select>
            </label>

            <button className="botao" type="submit" disabled={adicionando}>
              {adicionando ? "Adicionando..." : "Adicionar"}
            </button>
          </form>
        )}
      </section>

      {aviso && <p className="aviso">{aviso}</p>}
      {erro && <p className="erro">{erro}</p>}

      <nav className="abas" aria-label="Filtrar por status">
        <button
          type="button"
          className={`aba ${filtro === "TODOS" ? "ativa" : ""}`}
          onClick={() => setFiltro("TODOS")}
        >
          Todos ({contagem("TODOS")})
        </button>
        {OPCOES_STATUS.map((opcao) => (
          <button
            key={opcao.valor}
            type="button"
            className={`aba ${filtro === opcao.valor ? "ativa" : ""}`}
            onClick={() => setFiltro(opcao.valor)}
          >
            {opcao.rotulo} ({contagem(opcao.valor)})
          </button>
        ))}
      </nav>

      {carregando && <p>Carregando estante...</p>}

      {!carregando && filtradas.length === 0 && (
        <div className="painel">
          <p className="texto-suave">
            {filtro === "TODOS"
              ? "Sua estante ainda está vazia. Escolha um livro acima para começar!"
              : `Nenhum livro em "${rotuloStatus(filtro)}" por enquanto.`}
          </p>
        </div>
      )}

      <ul className="estante-lista">
        {filtradas.map((leitura) => {
          const capa = resolverCapa(leitura.capaUrl);
          const dataInicio = formatarData(leitura.dataInicio);
          const dataFim = formatarData(leitura.dataFim);
          const ocupado = salvandoId === leitura.id || removendoId === leitura.id;

          return (
            <li key={leitura.id} className="painel estante-cartao">
              <Link to={`/livros/${leitura.livroId}`} className="estante-capa-link">
                {capa ? (
                  <img className="estante-capa" src={capa} alt={`Capa de ${leitura.titulo}`} />
                ) : (
                  <div className="sem-capa estante-capa">📖</div>
                )}
              </Link>

              <div className="estante-info">
                <div className="estante-topo">
                  <div>
                    <Link to={`/livros/${leitura.livroId}`} className="estante-titulo">
                      {leitura.titulo}
                    </Link>
                    <p className="autor">{leitura.autor}</p>
                  </div>
                  <span className={`selo ${leitura.status === "LIDO" ? "selo-destaque" : ""}`}>
                    {rotuloStatus(leitura.status)}
                  </span>
                </div>

                <div className="progresso-linha">
                  <span>
                    {leitura.paginasLidas} de {leitura.totalPaginas} páginas
                  </span>
                  <strong>{leitura.porcentagem}%</strong>
                </div>

                <div
                  className="barra-progresso"
                  role="progressbar"
                  aria-valuenow={leitura.porcentagem}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="barra-progresso-preenchimento"
                    style={{ width: `${leitura.porcentagem}%` }}
                  />
                </div>

                {(dataInicio || dataFim) && (
                  <p className="detalhes estante-datas">
                    {dataInicio && `Início: ${dataInicio}`}
                    {dataInicio && dataFim && " · "}
                    {dataFim && `Conclusão: ${dataFim}`}
                  </p>
                )}

                <form
                  className="progresso-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void salvarProgresso(leitura);
                  }}
                >
                  <label className="progresso-input-label">
                    Página atual
                    <input
                      type="number"
                      min={0}
                      max={leitura.totalPaginas}
                      step={1}
                      className="campo progresso-input"
                      value={paginasRascunho[leitura.id] ?? String(leitura.paginasLidas)}
                      onChange={(e) =>
                        setPaginasRascunho((prev) => ({
                          ...prev,
                          [leitura.id]: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <button type="submit" className="botao" disabled={ocupado}>
                    {salvandoId === leitura.id ? "Salvando..." : "Salvar progresso"}
                  </button>

                  {leitura.status !== "LIDO" && (
                    <button
                      type="button"
                      className="botao-suave"
                      disabled={ocupado}
                      onClick={() => void salvarProgresso(leitura, leitura.totalPaginas)}
                    >
                      Marcar como lido
                    </button>
                  )}

                  <button
                    type="button"
                    className="botao-suave"
                    disabled={ocupado}
                    onClick={() => void removerLeitura(leitura)}
                  >
                    {removendoId === leitura.id ? "Removendo..." : "Remover"}
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="detalhes estante-nota">
        Dica: atualizar para 1 ou mais páginas move o livro para “Lendo”; chegar ao total de páginas conclui automaticamente como “Lido”.
      </p>
    </main>
  );
}