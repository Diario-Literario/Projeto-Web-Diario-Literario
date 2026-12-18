import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import { resolverCapa } from "./estanteUtils";
import type { LeituraEstante, Meta } from "./tipos";

export default function HomePage() {
  const anoAtual = new Date().getFullYear();

  const [leituras, setLeituras] = useState<LeituraEstante[]>([]);
  const [metas, setMetas] = useState<Meta[]>([]);
  const [paginasRascunho, setPaginasRascunho] = useState<Record<number, string>>({});
  const [salvandoId, setSalvandoId] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  async function carregarResumo() {
    const [dadosLeituras, dadosMetas] = await Promise.all([
      api<LeituraEstante[]>("/api/leituras"),
      api<Meta[]>("/api/metas"),
    ]);
    setLeituras(dadosLeituras);
    setMetas(dadosMetas);
    const mapa: Record<number, string> = {};
    for (const item of dadosLeituras) {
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
      api<Meta[]>("/api/metas"),
    ])
      .then(([dadosLeituras, dadosMetas]) => {
        if (!ativo) return;
        setLeituras(dadosLeituras);
        setMetas(dadosMetas);
        const mapa: Record<number, string> = {};
        for (const item of dadosLeituras) {
          mapa[item.id] = String(item.paginasLidas);
        }
        setPaginasRascunho(mapa);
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

  async function atualizarProgresso(leitura: LeituraEstante) {
    setErro("");
    setAviso("");

    const texto = paginasRascunho[leitura.id] ?? "";
    if (texto.trim() === "") {
      setErro("Informe o número de páginas lidas.");
      return;
    }

    const paginasLidas = Number(texto);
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
      await carregarResumo();
      setAviso(
        paginasLidas === leitura.totalPaginas
          ? `Parabéns! "${leitura.titulo}" foi concluído e somado à sua meta.`
          : `Progresso de "${leitura.titulo}" atualizado!`
      );
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvandoId(null);
    }
  }

  const lendoAgora = leituras.filter((item) => item.status === "LENDO");
  const totalQueroLer = leituras.filter((item) => item.status === "QUERO_LER").length;
  const totalLendo = lendoAgora.length;
  const totalLido = leituras.filter((item) => item.status === "LIDO").length;
  const totalAbandonado = leituras.filter((item) => item.status === "ABANDONADO").length;
  const metaAtual = metas.find((meta) => meta.ano === anoAtual) ?? null;

  return (
    <main className="pagina">
      <header className="hero">
        <div className="hero-texto">
          <p className="hero-oi">Olá, leitora!</p>
          <h1>Resumo de leitura</h1>
          <p className="subtitulo">Seu panorama de estante, progresso e metas</p>
          <div className="hero-busca">
            <Link to="/estante" className="botao">Abrir minha estante</Link>
            <Link to="/livros" className="botao-suave">Explorar catálogo</Link>
          </div>
        </div>
      </header>

      {aviso && <p className="aviso">{aviso}</p>}
      {erro && <p className="erro">{erro}</p>}

      {carregando ? (
        <p>Carregando resumo...</p>
      ) : (
        <>
          <section className="home-secao">
            <div className="resumo-grade">
              <Link to="/estante" className="painel resumo-cartao">
                <span className="resumo-numero">{totalQueroLer}</span>
                <span className="resumo-rotulo">Quero ler</span>
              </Link>
              <Link to="/estante" className="painel resumo-cartao">
                <span className="resumo-numero">{totalLendo}</span>
                <span className="resumo-rotulo">Lendo</span>
              </Link>
              <Link to="/estante" className="painel resumo-cartao">
                <span className="resumo-numero">{totalLido}</span>
                <span className="resumo-rotulo">Lidos</span>
              </Link>
              <Link to="/estante" className="painel resumo-cartao">
                <span className="resumo-numero">{totalAbandonado}</span>
                <span className="resumo-rotulo">Abandonados</span>
              </Link>
            </div>
          </section>

          <section className="home-secao painel">
            <div className="estante-topo">
              <h2>Meta de {anoAtual}</h2>
              <Link to="/metas" className="botao-suave">
                {metaAtual ? "Gerenciar metas" : "Definir meta"}
              </Link>
            </div>

            {metaAtual ? (
              <>
                <div className="progresso-linha">
                  <span>
                    <strong>{metaAtual.livrosLidos}</strong> de {metaAtual.metaLivros} livros concluídos
                  </span>
                  <strong>{metaAtual.porcentagem}%</strong>
                </div>
                <div
                  className="barra-progresso"
                  role="progressbar"
                  aria-valuenow={metaAtual.porcentagem}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="barra-progresso-preenchimento"
                    style={{ width: `${metaAtual.porcentagem}%` }}
                  />
                </div>
                <p className="detalhes">
                  {metaAtual.concluida
                    ? "Meta concluída!"
                    : metaAtual.faltam === 1
                      ? "Falta 1 livro para bater a meta."
                      : `Faltam ${metaAtual.faltam} livros para bater a meta.`}
                </p>
              </>
            ) : (
              <p className="texto-suave">
                Você ainda não definiu uma meta para {anoAtual}. Que tal escolher quantos livros deseja ler este ano?
              </p>
            )}
          </section>

          <section className="home-secao">
            <div className="estante-topo">
              <h2>Lendo agora</h2>
              <Link to="/estante" className="botao-suave">Ver estante completa</Link>
            </div>

            {lendoAgora.length === 0 ? (
              <div className="painel">
                <p className="texto-suave">
                  Nenhum livro em leitura no momento. Adicione um livro na sua estante e atualize a página atual!
                </p>
              </div>
            ) : (
              <ul className="estante-lista">
                {lendoAgora.map((leitura) => {
                  const capa = resolverCapa(leitura.capaUrl);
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
                        <Link to={`/livros/${leitura.livroId}`} className="estante-titulo">
                          {leitura.titulo}
                        </Link>
                        <p className="autor">{leitura.autor}</p>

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

                        <form
                          className="progresso-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            void atualizarProgresso(leitura);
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
                          <button
                            type="submit"
                            className="botao"
                            disabled={salvandoId === leitura.id}
                          >
                            {salvandoId === leitura.id ? "Salvando..." : "Atualizar"}
                          </button>
                        </form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}