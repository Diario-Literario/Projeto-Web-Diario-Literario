import LivroCartao from "./LivroCartao";

const livros = [
  { id: 1, titulo: "Duna", autor: "Frank Herbert", paginas: 680 },
  { id: 2, titulo: "O Hobbit", autor: "J. R. R. Tolkien", paginas: 310 },
  { id: 3, titulo: "Orgulho e Preconceito", autor: "Jane Austen", paginas: 424 },
];

export default function App() {
  return (
    <div>
      <h1>Meus livros</h1>
      {livros.map((livro) => (
        <LivroCartao
          key={livro.id}
          titulo={livro.titulo}
          autor={livro.autor}
          paginas={livro.paginas}
        />
      ))}
    </div>
  );
}