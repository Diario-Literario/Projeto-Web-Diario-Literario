import { useEffect, useState } from "react";
import { api } from "./api";
import Estrelas from "./Estrelas";
import type { Leitura, Resenha } from "./tipos";

export default function ResenhaLivro({ livroId, totalPaginas }: { livroId: number; totalPaginas: number }) {
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const [resenha, setResenha] = useState<Resenha | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState("");
  const [salvando, setSalvando] = useState(false);

  // Descobre se o livro está na estante e se já tem resenha
  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        const leituras = await api<Leitura[]>("/api/leituras");
        const minha = leituras.find((l) => l.livroId === livroId) ?? null;
        if (!ativo) return;
        setLeitura(minha);

        if (minha) {
          const resenhas = await api<Resenha[]>("/api/resenhas");
          const existente = resenhas.find((r) => r.leituraId === minha.id) ?? null;
          if (!ativo) return;
          setResenha(existente);
          if (existente) {
            setNota(existente.avaliacao);
            setComentario(existente.comentario ?? "");
          }
        }
      } catch (e) {
        if (ativo) setErro((e as Error).message);
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    carregar();
    return () => {
      ativo = false;
    };
  }, [livroId]);

  async function adicionarNaEstante() {
    setErro("");
    try {
      const resposta = await api<{ leitura: Leitura }>("/api/leituras", {
        method: "POST",
        body: JSON.stringify({ livroId }),
      });
      setLeitura({ id: resposta.leitura.id, livroId, status: resposta.leitura.status });
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  // Marcar como lido = dizer que leu todas as páginas (o backend muda o status sozinho)
  async function marcarComoLido() {
    if (!leitura) return;
    setErro("");
    try {
      await api(`/api/leituras/${leitura.id}/progresso`, {
        method: "PATCH",
        body: JSON.stringify({ paginasLidas: totalPaginas }),
      });
      setLeitura({ ...leitura, status: "LIDO" });
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setErro("");
    setAviso("");
    if (nota < 1) {
      setErro("Escolha uma nota de 1 a 5 estrelas.");
      return;
    }
    if (!leitura) return;

    setSalvando(true);
    try {
      if (resenha) {
        await api(`/api/resenhas/${resenha.id}`, {
          method: "PUT",
          body: JSON.stringify({ avaliacao: nota, comentario }),
        });
        setResenha({ ...resenha, avaliacao: nota, comentario });
        setAviso("Resenha atualizada!");
      } else {
        await api("/api/resenhas", {
          method: "POST",
          body: JSON.stringify({ leituraId: leitura.id, avaliacao: nota, comentario }),
        });
        // recarrega a lista para pegar o id da resenha criada
        const todas = await api<Resenha[]>("/api/resenhas");
        setResenha(todas.find((r) => r.leituraId === leitura.id) ?? null);
        setAviso("Resenha salva!");
      }
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    if (!resenha || !window.confirm("Excluir sua resenha?")) return;
    setErro("");
    try {
      await api(`/api/resenhas/${resenha.id}`, { method: "DELETE" });
      setResenha(null);
      setNota(0);
      setComentario("");
      setAviso("Resenha excluída.");
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  if (carregando) return <section className="resenha"><p>Carregando resenha...</p></section>;

  return (
    <section className="resenha">
      <h2>Minha resenha</h2>

      {erro && <p className="erro">{erro}</p>}
      {aviso && <p className="aviso">{aviso}</p>}

      {!leitura ? (
        <>
          <p>Para avaliar, primeiro adicione este livro à sua estante.</p>
          <button className="botao" onClick={adicionarNaEstante}>Adicionar à minha estante</button>
        </>
      ) : leitura.status !== "LIDO" && !resenha ? (
        <>
          <p>Você só pode fazer a resenha depois de terminar de ler o livro.</p>
          <button className="botao" onClick={marcarComoLido}>Marcar como lido</button>
        </>
      ) : (
        <form onSubmit={salvar} className="formulario" noValidate>
          <Estrelas valor={nota} aoMudar={setNota} />
          <label>
            Comentário
            <textarea
              className="campo"
              rows={4}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="O que você achou do livro?"
            />
          </label>
          <div className="acoes">
            <button className="botao" disabled={salvando}>
              {salvando ? "Salvando..." : resenha ? "Atualizar resenha" : "Salvar resenha"}
            </button>
            {resenha && (
              <button type="button" className="botao-suave" onClick={excluir}>
                Excluir resenha
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}