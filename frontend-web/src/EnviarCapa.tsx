import { useState } from "react";
import type { ChangeEvent } from "react";
import { api } from "./api";
import type { Livro } from "./tipos";

const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp"];
const TAMANHO_MAXIMO = 2 * 1024 * 1024; // 2 MB, o mesmo limite do backend

interface Props {
  livroId: number;
  aoEnviar: (capaUrl: string | null) => void;
}

export default function EnviarCapa({ livroId, aoEnviar }: Props) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [previa, setPrevia] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const escolhido = evento.target.files?.[0] ?? null;
    setErro("");
    setArquivo(null);
    setPrevia("");
    if (!escolhido) return;

    // Conferimos aqui antes de enviar, para dar uma resposta rápida
    if (!TIPOS_ACEITOS.includes(escolhido.type)) {
      setErro("Escolha uma imagem JPG, PNG ou WEBP.");
      return;
    }
    if (escolhido.size > TAMANHO_MAXIMO) {
      setErro("A imagem deve ter no máximo 2 MB.");
      return;
    }
    setArquivo(escolhido);
    setPrevia(URL.createObjectURL(escolhido)); // endereço temporário só para mostrar a prévia
  }

  async function enviar() {
    if (!arquivo) return;
    setEnviando(true);
    setErro("");
    try {
      // O arquivo vai dentro de um FormData, no campo "capa" (o nome que o backend espera)
      const dados = new FormData();
      dados.append("capa", arquivo);

      const resposta = await api<{ livro: Livro }>(`/api/livros/${livroId}/capa`, {
        method: "POST",
        body: dados,
      });
      aoEnviar(resposta.livro.capa_url);
      setArquivo(null);
      setPrevia("");
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="envio-capa">
      <label>
        Trocar capa (JPG, PNG ou WEBP, até 2 MB)
        <input className="campo" type="file" accept="image/jpeg,image/png,image/webp" onChange={escolher} />
      </label>

      {previa && <img className="previa" src={previa} alt="Prévia da nova capa" />}
      {erro && <p className="erro">{erro}</p>}

      {arquivo && (
        <button className="botao" onClick={enviar} disabled={enviando}>
          {enviando ? "Enviando..." : "Enviar capa"}
        </button>
      )}
    </div>
  );
}