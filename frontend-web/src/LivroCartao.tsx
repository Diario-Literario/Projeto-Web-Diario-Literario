interface Props {
  titulo: string;
  autor: string;
  paginas: number;
}

export default function LivroCartao({ titulo, autor, paginas }: Props) {
  return (
    <div>
      <h2>{titulo}</h2>
      <p>{autor}</p>
      <p>{paginas} páginas</p>
    </div>
  );
}