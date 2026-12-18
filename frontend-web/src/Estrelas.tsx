import { useState } from "react";

interface Props {
  valor: number; // nota atual (0 = nenhuma)
  aoMudar?: (nota: number) => void; // se não passar, só mostra (somente leitura)
}

export default function Estrelas({ valor, aoMudar }: Props) {
  const [sobre, setSobre] = useState(0); // estrela em que o mouse está

  const mostrada = sobre || valor;

  return (
    <span className="estrelas" aria-label={`Nota ${valor} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!aoMudar}
          className={n <= mostrada ? "estrela cheia" : "estrela"}
          onClick={() => aoMudar?.(n)}
          onMouseEnter={() => aoMudar && setSobre(n)}
          onMouseLeave={() => setSobre(0)}
          aria-label={`${n} estrela${n > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}